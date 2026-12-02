import React, { useState } from 'react';
import {
  Camera,
  Check,
  FileCheck2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { generateManifestHash, truncateHash } from '../data/relokaData';
import { ManifestChecklistItem, OrderRecord } from '../types/reloka';

interface OnChainManifestModalProps {
  order: OrderRecord;
  onSaveManifest: (
    orderId: string,
    manifestHash: string,
    checklist: ManifestChecklistItem[]
  ) => void;
  onClose: () => void;
}

export const OnChainManifestModal: React.FC<OnChainManifestModalProps> = ({
  order,
  onSaveManifest,
  onClose,
}) => {
  const initialChecklist: ManifestChecklistItem[] =
    order.manifestChecklist && order.manifestChecklist.length > 0
      ? order.manifestChecklist
      : (order.cargoItems.length > 0 ? order.cargoItems : ['Kasur', 'Kardus Pakaian']).map(
          (item) => ({
            item,
            condition: 'Baik & Utuh',
            verified: true,
          })
        );

  const [checklist, setChecklist] = useState<ManifestChecklistItem[]>(initialChecklist);
  const [photoCount, setPhotoCount] = useState<number>(order.cargoPhotoAttached ? 3 : 2);
  const [isMinting, setIsMinting] = useState<boolean>(false);

  const alreadyHashed = Boolean(order.manifestHash);

  const toggleItemVerified = (idx: number) => {
    if (alreadyHashed) return;
    setChecklist((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, verified: !row.verified } : row))
    );
  };

  const toggleCondition = (idx: number) => {
    if (alreadyHashed) return;
    setChecklist((prev) =>
      prev.map((row, i) =>
        i === idx
          ? {
              ...row,
              condition: row.condition === 'Baik & Utuh' ? 'Perlu Hati-hati' : 'Baik & Utuh',
            }
          : row
      )
    );
  };

  const handleHashToBlockchain = () => {
    setIsMinting(true);
    setTimeout(() => {
      const hash = generateManifestHash(`${order.id}-${Date.now()}-${checklist.length}`);
      setIsMinting(false);
      onSaveManifest(order.id, hash, checklist);
    }, 950);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/65 dark:bg-black/80 backdrop-blur-xs">
      <div className="max-h-[88%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl border-t border-transparent dark:border-slate-800 space-y-4 no-scrollbar">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400">
              Secured by Blockchain · NFT Digital Manifest
            </p>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
              Berita Acara Digital (On-Chain)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Foto barang dan checklist kondisi ini di-hash ke blockchain sebagai bukti asuransi anti-ubah (tamper-proof) jika terjadi kerusakan selama perjalanan.
        </p>

        {/* Evidence Photos */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                {photoCount} Foto Kondisi Muat Barang
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Dicek bersama {order.driver.name} ({order.driver.plate})
              </p>
            </div>
          </div>
          {!alreadyHashed && (
            <button
              type="button"
              onClick={() => setPhotoCount((c) => c + 1)}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-bold text-[#2563EB] dark:text-blue-400"
            >
              + Foto
            </button>
          )}
        </div>

        {/* Checklist Items */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
            Checklist Kondisi Barang
          </p>
          {checklist.map((row, idx) => (
            <div
              key={row.item}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3"
            >
              <button
                type="button"
                onClick={() => toggleItemVerified(idx)}
                className="flex items-center gap-2.5 min-w-0 text-left"
              >
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    row.verified
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {row.verified && <Check className="h-3.5 w-3.5" />}
                </div>
                <span className="truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                  {row.item}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleCondition(idx)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                  row.condition === 'Baik & Utuh'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                }`}
              >
                {row.condition}
              </button>
            </div>
          ))}
        </div>

        {/* Hash Status or Mint CTA */}
        {alreadyHashed ? (
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 p-3.5">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              <FileCheck2 className="h-4 w-4" />
              Berita Acara Terkunci di RelokaChain
            </div>
            <p className="font-mono-code mt-1 text-xs font-bold text-[#0F172A] dark:text-slate-100">
              Manifest Hash: {truncateHash(order.manifestHash)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
              Dicatat {order.manifestTimestamp || 'Baru saja'} · Berlaku sebagai bukti klaim asuransi
            </p>
          </div>
        ) : (
          <button
            type="button"
            disabled={isMinting}
            onClick={handleHashToBlockchain}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] text-sm font-bold text-white shadow-md shadow-blue-600/20 active:scale-[0.98] disabled:opacity-60"
          >
            {isMinting ? (
              <>
                <Lock className="h-4 w-4 animate-pulse" />
                Mencatat Hash ke Blockchain...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Kunci & Hash ke Blockchain (+10 RLK)
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
