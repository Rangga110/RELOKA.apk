import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Minus,
  Plus,
  RotateCcw,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  CARGO_VOLUME_ITEMS,
  FLEET_OPTIONS,
  formatRupiah,
  recommendFleetByCargo,
} from '../data/relokaData';
import { FleetId } from '../types/reloka';
import { FleetIllustration } from './FleetIllustration';

interface VolumeCalculatorModalProps {
  initialQuantities?: Record<string, number>;
  onApplyRecommendation: (params: {
    fleetId: FleetId;
    quantities: Record<string, number>;
    cargoChips: string[];
  }) => void;
  onClose: () => void;
}

const PRESET_SCENARIOS: { label: string; quantities: Record<string, number> }[] = [
  {
    label: 'Anak Kost Standar',
    quantities: { kardus_sedang: 4, koper_besar: 1, kasur_lipat: 1, meja_belajar: 1 },
  },
  {
    label: 'Kost + Perabot Besar',
    quantities: { kardus_sedang: 5, springbed: 1, kulkas: 1, lemari: 1 },
  },
  {
    label: 'Kirim Kardus Saja',
    quantities: { kardus_sedang: 2 },
  },
];

export const VolumeCalculatorModal: React.FC<VolumeCalculatorModalProps> = ({
  initialQuantities,
  onApplyRecommendation,
  onClose,
}) => {
  const [quantities, setQuantities] = useState<Record<string, number>>(
    initialQuantities || {
      kardus_sedang: 4,
      koper_besar: 1,
      kasur_lipat: 1,
    }
  );

  const recommendation = useMemo(() => recommendFleetByCargo(quantities), [quantities]);
  const recommendedFleet =
    FLEET_OPTIONS.find((f) => f.id === recommendation.fleetId) || FLEET_OPTIONS[1];

  const updateQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#F8FAFC] dark:bg-slate-950">
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Kalkulator Volume Barang</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Rekomendasi otomatis Blind Van vs Pickup
          </p>
        </div>

        <button
          type="button"
          onClick={() => setQuantities({})}
          aria-label="Reset barang"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Live Recommendation Card (Pinned Summary above scroll list) */}
      <div className="shrink-0 bg-white dark:bg-slate-900 px-4 py-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-3.5 text-white shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Rekomendasi Armada</span>
              </div>
              <h2 className="mt-0.5 text-base font-extrabold text-white">
                {recommendedFleet.name}
              </h2>
              <p className="text-xs font-bold tabular-nums text-blue-300">
                Mulai {formatRupiah(recommendedFleet.basePrice)}
              </p>
            </div>

            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1">
              <FleetIllustration fleetId={recommendedFleet.id} className="h-11 w-16" />
            </div>
          </div>

          {/* Volume & Weight Telemetry */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-300 tabular-nums">
                Volume: <strong className="text-white">{recommendation.totalVolumeM3} m³</strong> /{' '}
                {recommendation.capacityM3} m³
              </span>
              <span className="text-slate-300 tabular-nums">
                Berat: <strong className="text-white">{recommendation.totalWeightKg} kg</strong> /{' '}
                {recommendation.capacityKg} kg
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full transition-all ${
                  recommendation.fillPercent >= 85 ? 'bg-[#F59E0B]' : 'bg-[#3B82F6]'
                }`}
                style={{ width: `${Math.max(4, recommendation.fillPercent)}%` }}
              />
            </div>
            <p className="pt-0.5 text-[11px] leading-snug text-slate-200">
              {recommendation.reason}
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setQuantities(preset.quantities)}
              className="shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-[#2563EB] dark:hover:text-blue-400 whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Cargo Item Steppers */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 no-scrollbar">
        {CARGO_VOLUME_ITEMS.map((item) => {
          const qty = quantities[item.id] || 0;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border bg-white dark:bg-slate-900 p-3.5 transition-colors ${
                qty > 0 ? 'border-[#2563EB]/40 dark:border-blue-500/50 shadow-xs' : 'border-slate-100 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    qty > 0 ? 'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Box className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">{item.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.dimensions} · {item.volumeM3} m³ · {item.weightKg} kg
                  </p>
                  {item.minFleet === 'pickup_bak' && (
                    <p className="mt-0.5 text-[10px] font-semibold text-[#F59E0B]">
                      Minimal Pickup Bak
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => updateQty(item.id, -1)}
                  disabled={qty === 0}
                  aria-label={`Kurangi ${item.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-35 active:scale-95"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-5 text-center text-sm font-bold tabular-nums text-[#0F172A] dark:text-slate-100">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(item.id, 1)}
                  aria-label={`Tambah ${item.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Apply CTA */}
      <div className="shrink-0 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Batal"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>
        <button
          type="button"
          disabled={recommendation.totalItems === 0}
          onClick={() =>
            onApplyRecommendation({
              fleetId: recommendation.fleetId,
              quantities,
              cargoChips: recommendation.selectedChipNames,
            })
          }
          className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-[#2563EB] px-4 text-sm font-bold text-white shadow-md shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
        >
          Pilih {recommendedFleet.shortName} ({recommendation.totalItems} barang)
        </button>
      </div>
    </div>
  );
};
