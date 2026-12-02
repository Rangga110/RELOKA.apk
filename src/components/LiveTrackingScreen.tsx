import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Star,
  MessageCircle,
  Phone,
  Share2,
  CheckCircle2,
  ShieldCheck,
  Navigation,
  PhoneOff,
  Mic,
  Volume2,
  X,
  Lock,
  Unlock,
  FileCheck2,
  ExternalLink,
} from 'lucide-react';
import { ManifestChecklistItem, OrderRecord, OrderStatus } from '../types/reloka';
import { formatRupiah, truncateHash } from '../data/relokaData';
import { MalangRouteMap } from './MalangRouteMap';
import { OnChainProofModal } from './OnChainProofModal';
import { OnChainManifestModal } from './OnChainManifestModal';

interface LiveTrackingScreenProps {
  order: OrderRecord;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onSaveManifest: (
    orderId: string,
    manifestHash: string,
    checklist: ManifestChecklistItem[]
  ) => void;
  onCompleteWithReview: (
    orderId: string,
    rating: number,
    tipAmount: number,
    tags: string[]
  ) => void;
  onOpenChatWithDriver: () => void;
  onClose: () => void;
}

const STEPS: { status: OrderStatus; label: string; desc: string }[] = [
  {
    status: 'pickup',
    label: 'Menuju Lokasi Jemput',
    desc: 'Driver sedang meluncur ke titik penjemputan',
  },
  {
    status: 'loading',
    label: 'Proses Muat Barang',
    desc: 'Penataan & pengikatan barang agar aman di perjalanan',
  },
  {
    status: 'transit',
    label: 'Dalam Perjalanan',
    desc: 'Armada menuju lokasi tujuan di Malang',
  },
  {
    status: 'completed',
    label: 'Selesai',
    desc: 'Semua barang telah diturunkan dengan aman',
  },
];

const REVIEW_TAGS = ['Ramah & Cekatan', 'Barang Aman', 'Tepat Waktu', 'Helper Membantu'];
const TIP_OPTIONS = [0, 5000, 10000, 20000];

export const LiveTrackingScreen: React.FC<LiveTrackingScreenProps> = ({
  order,
  onUpdateStatus,
  onSaveManifest,
  onCompleteWithReview,
  onOpenChatWithDriver,
  onClose,
}) => {
  const [shareToast, setShareToast] = useState(false);
  const [showCallOverlay, setShowCallOverlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showOnChainProof, setShowOnChainProof] = useState(false);
  const [showManifestModal, setShowManifestModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [tipAmount, setTipAmount] = useState(10000);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Ramah & Cekatan', 'Barang Aman']);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Automatic transition from searching -> pickup after 1.8 seconds
  useEffect(() => {
    if (order.status === 'searching') {
      const timer = setTimeout(() => {
        onUpdateStatus(order.id, 'pickup');
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [order.id, order.status, onUpdateStatus]);

  const currentStepIndex = STEPS.findIndex((s) => s.status === order.status);

  const handleAdvanceStep = () => {
    if (order.status === 'pickup') {
      onUpdateStatus(order.id, 'loading');
    } else if (order.status === 'loading') {
      onUpdateStatus(order.id, 'transit');
    } else if (order.status === 'transit') {
      setShowRatingModal(true);
    }
  };

  const handleSimulateComplete = () => {
    onUpdateStatus(order.id, 'transit');
    setShowRatingModal(true);
  };

  const handleShareTracking = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`https://reloka.id/track/${order.id}`).catch(() => {});
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2400);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#F8FAFC] dark:bg-slate-950">
      {/* Top Bar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali ke beranda"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
            {order.status === 'searching' ? 'Mencari Driver Terdekat' : 'Lacak Pindahan Live'}
          </p>
          <p className="font-mono-code text-[11px] font-semibold text-slate-500 dark:text-slate-400">#{order.id}</p>
        </div>

        <button
          type="button"
          onClick={handleShareTracking}
          aria-label="Bagikan Live Tracking"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#2563EB] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60"
        >
          <Share2 className="h-5 w-5" />
        </button>
      </div>

      {/* Toast Notification */}
      {shareToast && (
        <div className="absolute top-16 left-4 right-4 z-50 rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg border border-transparent dark:border-slate-700">
          Tautan Live Tracking disalin · reloka.id/track/{order.id}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar">
        {/* Map Preview */}
        <MalangRouteMap
          pickup={order.pickup}
          dropoff={order.dropoff}
          distanceKm={order.distanceKm}
          durationMin={order.durationMin}
          trackingStatus={order.status}
        />

        {order.status === 'searching' ? (
          /* Searching Animation Card */
          <div className="flex flex-col items-center rounded-2xl bg-white dark:bg-slate-900 p-6 text-center shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <span className="animate-radar absolute inset-0 rounded-full bg-blue-500/30" />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-md">
                <Navigation className="h-6 w-6" />
              </div>
            </div>
            <h3 className="mt-4 text-base font-bold text-[#0F172A] dark:text-slate-100">
              Menghubungkan ke Mitra Reloka...
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Mencari armada terdekat di sekitar {order.pickup.area}
            </p>
          </div>
        ) : (
          <>
            {/* Driver Matched Card */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {!avatarFailed ? (
                    <img
                      src={order.driver.avatarUrl}
                      alt={order.driver.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                      BS
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-base font-bold text-[#0F172A] dark:text-slate-100">
                        {order.driver.name}
                      </h3>
                      <span className="flex items-center gap-0.5 text-xs font-bold tabular-nums text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {order.driver.rating}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{order.driver.vehicle}</p>
                    <p className="font-mono-code mt-0.5 text-xs font-bold text-[#2563EB] dark:text-blue-400">
                      {order.driver.plate} · {order.driver.tripsCount} pindahan
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Action Buttons */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={onOpenChatWithDriver}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 px-2 text-xs font-bold text-[#2563EB] dark:text-blue-400 transition-colors hover:bg-blue-100 dark:hover:bg-blue-900/50 active:scale-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat Driver
                </button>
                <button
                  type="button"
                  onClick={() => setShowCallOverlay(true)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-2 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
                >
                  <Phone className="h-4 w-4" />
                  Telepon
                </button>
                <button
                  type="button"
                  onClick={handleShareTracking}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-2 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
                >
                  <Share2 className="h-4 w-4" />
                  Bagikan
                </button>
              </div>
            </div>

            {/* Live Status Stepper */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Status Pindahan</h3>
                {order.insurance && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Dilindungi Asuransi
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {STEPS.map((st, index) => {
                  const isDone = index < currentStepIndex || order.status === 'completed';
                  const isCurrent = index === currentStepIndex && order.status !== 'completed';
                  return (
                    <div key={st.status} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                            isDone
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : isCurrent
                              ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                        </div>
                        {index < STEPS.length - 1 && (
                          <div
                            className={`mt-1 h-6 w-0.5 ${
                              isDone ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-700'
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-0.5">
                        <p
                          className={`text-xs font-bold ${
                            isCurrent
                              ? 'text-[#2563EB] dark:text-blue-400'
                              : isDone
                              ? 'text-[#0F172A] dark:text-slate-100'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {st.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{st.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RelokaChain Smart Contract Escrow & Digital Manifest */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-emerald-200/80 dark:border-emerald-900/60 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    {order.escrowStatus === 'RELEASED' ? (
                      <Unlock className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      RelokaChain · {order.escrowNetwork || 'Polygon PoS'}
                    </p>
                    <p className="truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                      {order.escrowProtected !== false
                        ? order.escrowStatus === 'RELEASED'
                          ? 'Escrow Cair ke Mitra (RELEASED)'
                          : 'Dana Terkunci di Escrow (LOCKED)'
                        : 'Pembayaran Reguler'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowOnChainProof(true)}
                  className="shrink-0 flex items-center gap-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
                >
                  Lihat Bukti On-Chain
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>

              <p className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                Tx Hash: {truncateHash(order.escrowTxHash)} · Dana {formatRupiah(order.totalPrice)} aman terkunci
              </p>

              {/* Blockchain-Verified Goods Handover (Berita Acara Digital) */}
              <button
                type="button"
                onClick={() => setShowManifestModal(true)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition-all active:scale-[0.99] ${
                  order.manifestHash
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/35'
                    : order.status === 'loading'
                    ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/50 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCheck2
                    className={`h-4 w-4 shrink-0 ${
                      order.manifestHash
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#2563EB] dark:text-blue-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                      Berita Acara Digital (On-Chain Manifest)
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {order.manifestHash
                        ? `Tercatat · Hash ${truncateHash(order.manifestHash)}`
                        : 'Catat foto & kondisi barang anti-ubah sebelum jalan'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-[#2563EB] dark:text-blue-400">
                  {order.manifestHash ? 'Lihat' : 'Catat →'}
                </span>
              </button>
            </div>

            {/* Route & Payment Info */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Jemput</span>
                <span className="font-semibold text-[#0F172A] dark:text-slate-100 text-right">
                  {order.pickup.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Tujuan</span>
                <span className="font-semibold text-[#0F172A] dark:text-slate-100 text-right">
                  {order.dropoff.name}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="font-bold text-[#0F172A] dark:text-slate-100">Total Biaya</span>
                <span className="font-extrabold tabular-nums text-[#2563EB] dark:text-blue-400">
                  {formatRupiah(order.totalPrice)}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Simulation Action Footer */}
      {order.status !== 'searching' && order.status !== 'completed' && (
        <div className="shrink-0 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex gap-2">
          {order.status !== 'transit' && (
            <button
              type="button"
              onClick={handleAdvanceStep}
              className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 px-3 text-xs font-bold text-[#2563EB] dark:text-blue-400 active:scale-[0.98]"
            >
              Tahap Berikutnya
            </button>
          )}
          <button
            type="button"
            onClick={handleSimulateComplete}
            className="flex h-12 flex-[1.4] items-center justify-center rounded-2xl bg-[#F59E0B] px-4 text-xs font-extrabold text-white shadow-md shadow-amber-500/20 active:scale-[0.98]"
          >
            Simulasikan Perjalanan Selesai
          </button>
        </div>
      )}

      {/* Simulated In-App Call Overlay */}
      {showCallOverlay && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-between bg-slate-900 px-6 py-12 text-white">
          <div className="text-center">
            <p className="text-xs font-semibold text-blue-300">Panggilan Suara Reloka (Gratis)</p>
            <h3 className="mt-2 text-2xl font-bold">{order.driver.name}</h3>
            <p className="mt-1 text-sm text-slate-300">Menghubungkan...</p>
          </div>

          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-slate-800 border-4 border-blue-500/40 overflow-hidden">
            {!avatarFailed ? (
              <img
                src={order.driver.avatarUrl}
                alt={order.driver.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold">BS</span>
            )}
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className={`flex h-14 w-14 items-center justify-center rounded-full ${
                isMuted ? 'bg-white text-slate-900' : 'bg-slate-800 text-white'
              }`}
              aria-label="Bisukan mikrofon"
            >
              <Mic className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => setShowCallOverlay(false)}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg"
              aria-label="Tutup telepon"
            >
              <PhoneOff className="h-7 w-7" />
            </button>
            <button
              type="button"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-800 text-white"
              aria-label="Speaker"
            >
              <Volume2 className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}

      {/* Rating & Tipping Modal */}
      {showRatingModal && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs">
          <div className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl border-t border-transparent dark:border-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Pindahan Selesai!</h3>
              <button
                type="button"
                onClick={() => setShowRatingModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-800 p-3">
              <img
                src={order.driver.avatarUrl}
                alt={order.driver.name}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{order.driver.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Bagaimana layanan pindahanmu hari ini?</p>
              </div>
            </div>

            {/* 1-5 Star Selector */}
            <div className="my-4 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Beri ${star} bintang`}
                  className="p-1 transition-transform active:scale-110"
                >
                  <Star
                    className={`h-9 w-9 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200 dark:text-slate-700 fill-slate-100 dark:fill-slate-800'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Feedback Tags */}
            <div className="flex flex-wrap justify-center gap-2">
              {REVIEW_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            {/* Tipping */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-[#0F172A] dark:text-slate-100">
                Beri Tip Apresiasi untuk Driver (Opsional)
              </p>
              <div className="grid grid-cols-4 gap-2">
                {TIP_OPTIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTipAmount(amt)}
                    className={`h-10 rounded-xl border text-xs font-bold tabular-nums transition-colors ${
                      tipAmount === amt
                        ? 'border-[#F59E0B] bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {amt === 0 ? 'Tanpa Tip' : formatRupiah(amt)}
                  </button>
                ))}
              </div>
            </div>

            {order.escrowProtected !== false && (
              <div className="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                <p className="font-bold">Konfirmasi Smart Contract Escrow</p>
                <p className="mt-0.5 text-[11px]">
                  Dana {formatRupiah(order.totalPrice)} akan otomatis cair ke Mitra Driver & kamu mendapat +{order.rlkEarned || 25} RLK Token.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                onCompleteWithReview(order.id, rating, tipAmount, selectedTags);
                setShowRatingModal(false);
              }}
              className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md shadow-blue-600/20 active:scale-[0.98]"
            >
              Konfirmasi Aman & Cairkan Escrow
            </button>
          </div>
        </div>
      )}

      {showOnChainProof && (
        <OnChainProofModal order={order} onClose={() => setShowOnChainProof(false)} />
      )}

      {showManifestModal && (
        <OnChainManifestModal
          order={order}
          onSaveManifest={(id, hash, checklist) => {
            onSaveManifest(id, hash, checklist);
            setShowManifestModal(false);
          }}
          onClose={() => setShowManifestModal(false)}
        />
      )}
    </div>
  );
};
