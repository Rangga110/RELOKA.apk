import React, { useState } from 'react';
import {
  ClipboardList,
  MapPin,
  RotateCcw,
  Star,
  CalendarClock,
  Receipt,
  Navigation,
  X,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { FLEET_OPTIONS, formatRupiah, truncateHash } from '../data/relokaData';
import { FleetId, OrderRecord, ServiceId } from '../types/reloka';
import { OnChainProofModal } from './OnChainProofModal';

interface OrdersScreenProps {
  orders: OrderRecord[];
  onTrackOrder: (order: OrderRecord) => void;
  onRebookOrder: (preset: {
    serviceId: ServiceId;
    fleetId: FleetId;
    pickupId: string;
    dropoffId: string;
  }) => void;
  onCancelScheduled: (orderId: string) => void;
}

type OrderFilter = 'active' | 'history' | 'scheduled';

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  orders,
  onTrackOrder,
  onRebookOrder,
  onCancelScheduled,
}) => {
  const [filter, setFilter] = useState<OrderFilter>('active');
  const [receiptOrder, setReceiptOrder] = useState<OrderRecord | null>(null);
  const [proofOrder, setProofOrder] = useState<OrderRecord | null>(null);

  const activeOrders = orders.filter(
    (o) =>
      o.status === 'searching' ||
      o.status === 'pickup' ||
      o.status === 'loading' ||
      o.status === 'transit'
  );
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const scheduledOrders = orders.filter((o) => o.status === 'scheduled');

  const visibleOrders =
    filter === 'active'
      ? activeOrders
      : filter === 'history'
      ? completedOrders
      : scheduledOrders;

  const statusLabels: Record<OrderRecord['status'], string> = {
    searching: 'Mencari Driver',
    pickup: 'Menuju Jemput',
    loading: 'Muat Barang',
    transit: 'Dalam Perjalanan',
    completed: 'Selesai',
    scheduled: 'Terjadwal',
  };

  return (
    <div className="px-4 pt-4 pb-6">
      <h1 className="text-xl font-extrabold text-[#0F172A] dark:text-slate-100">Pesanan Saya</h1>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        Pantau pindahan berlangsung, jadwal, dan riwayat struk
      </p>

      {/* Segmented Control */}
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800 p-1">
        <button
          type="button"
          onClick={() => setFilter('active')}
          className={`min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            filter === 'active'
              ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Berlangsung ({activeOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('history')}
          className={`min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            filter === 'history'
              ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Riwayat ({completedOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('scheduled')}
          className={`min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            filter === 'scheduled'
              ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Terjadwal ({scheduledOrders.length})
        </button>
      </div>

      {/* Order List */}
      <div className="mt-4 space-y-3">
        {visibleOrders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl bg-white dark:bg-slate-900 p-8 text-center border border-slate-100 dark:border-slate-800">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
              <ClipboardList className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-[#0F172A] dark:text-slate-100">
              Belum ada pesanan di kategori ini
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Pesanan pindahan yang kamu buat di Beranda akan muncul di sini.
            </p>
          </div>
        ) : (
          visibleOrders.map((order) => {
            const fleet = FLEET_OPTIONS.find((f) => f.id === order.fleetId);
            return (
              <div
                key={order.id}
                className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-bold text-slate-500 dark:text-slate-400">
                    #{order.id} · {fleet?.shortName}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      order.status === 'completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : order.status === 'scheduled'
                        ? 'text-[#F59E0B]'
                        : 'text-[#2563EB] dark:text-blue-400'
                    }`}
                  >
                    {statusLabels[order.status]}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
                    <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                      {order.pickup.name} → {order.dropoff.name}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {order.scheduledFor ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                        <CalendarClock className="h-3.5 w-3.5" />
                        Jadwal: {order.scheduledFor}
                      </span>
                    ) : (
                      `${order.createdAt} · ${order.distanceKm} km`
                    )}
                  </p>
                  {order.escrowProtected && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Escrow {order.escrowStatus === 'RELEASED' ? 'Cair' : 'Terkunci'} ·{' '}
                        <span className="font-mono-code">{truncateHash(order.escrowTxHash)}</span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
                  <div>
                    <p className="text-[10px] font-medium text-slate-400">Total Bayar</p>
                    <p className="text-sm font-extrabold tabular-nums text-[#0F172A] dark:text-slate-100">
                      {formatRupiah(order.totalPrice)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Struk
                    </button>

                    {order.status === 'completed' ? (
                      <button
                        type="button"
                        onClick={() =>
                          onRebookOrder({
                            serviceId: order.serviceId,
                            fleetId: order.fleetId,
                            pickupId: order.pickup.id,
                            dropoffId: order.dropoff.id,
                          })
                        }
                        className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 text-xs font-bold text-white active:scale-95"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Pesan Lagi
                      </button>
                    ) : order.status === 'scheduled' ? (
                      <button
                        type="button"
                        onClick={() => onCancelScheduled(order.id)}
                        className="flex min-h-[38px] items-center gap-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 px-3 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                      >
                        Batalkan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onTrackOrder(order)}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 text-xs font-bold text-white active:scale-95"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Lacak Live
                      </button>
                    )}
                  </div>
                </div>

                {order.rating && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>Rating {order.rating}/5</span>
                    {order.tipAmount ? <span>· Tip {formatRupiah(order.tipAmount)}</span> : null}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Receipt Modal */}
      {receiptOrder && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-xs">
          <div className="max-h-[80%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                  Struk Digital RELOKA
                </h3>
                <p className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                  #{receiptOrder.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Driver</span>
                <span className="font-bold text-[#0F172A] dark:text-slate-100">
                  {receiptOrder.driver.name} ({receiptOrder.driver.plate})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Rute</span>
                <span className="font-semibold text-[#0F172A] dark:text-slate-100 text-right">
                  {receiptOrder.pickup.name.split(' (')[0]} → {receiptOrder.dropoff.name.split(' (')[0]}
                </span>
              </div>
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-slate-400">Tarif Dasar Armada</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(receiptOrder.baseFare)}
                </span>
              </div>
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-slate-400">
                  Biaya Jarak ({receiptOrder.distanceKm} km)
                </span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(receiptOrder.distanceFare)}
                </span>
              </div>
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-slate-400">Layanan Tambahan & Asuransi</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(receiptOrder.addonsFare)}
                </span>
              </div>
              {receiptOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Diskon ({receiptOrder.voucherCode})</span>
                  <span className="tabular-nums">-{formatRupiah(receiptOrder.discountAmount)}</span>
                </div>
              )}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between text-sm font-extrabold text-[#0F172A] dark:text-slate-100">
                <span>Total Dibayar</span>
                <span className="tabular-nums text-[#2563EB] dark:text-blue-400">
                  {formatRupiah(receiptOrder.totalPrice)}
                </span>
              </div>
            </div>

            {receiptOrder.escrowProtected && (
              <button
                type="button"
                onClick={() => {
                  const target = receiptOrder;
                  setReceiptOrder(null);
                  setProofOrder(target);
                }}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-xs font-bold text-emerald-700 dark:text-emerald-300 active:scale-[0.98]"
              >
                <ShieldCheck className="h-4 w-4" />
                Lihat Bukti On-Chain ({truncateHash(receiptOrder.escrowTxHash)})
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {proofOrder && (
        <OnChainProofModal order={proofOrder} onClose={() => setProofOrder(null)} />
      )}
    </div>
  );
};
