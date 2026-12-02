import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Lock,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import {
  ESCROW_CONTRACT_ADDRESS,
  formatRupiah,
  generateTxHash,
  truncateHash,
} from '../data/relokaData';
import { OrderRecord } from '../types/reloka';

interface OnChainProofModalProps {
  order: OrderRecord;
  onClose: () => void;
}

export const OnChainProofModal: React.FC<OnChainProofModalProps> = ({
  order,
  onClose,
}) => {
  const [copiedKey, setCopiedKey] = useState<string>('');

  const txHash = order.escrowTxHash || generateTxHash(order.id);
  const contractAddr = order.escrowContractAddress || ESCROW_CONTRACT_ADDRESS;
  const network = order.escrowNetwork || 'Polygon PoS';
  const blockNum = order.escrowBlockNumber || 64819512;
  const isReleased = order.escrowStatus === 'RELEASED' || order.status === 'completed';

  const handleCopy = (val: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/65 dark:bg-black/80 backdrop-blur-xs">
      <div className="max-h-[86%] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl border-t border-transparent dark:border-slate-800 space-y-4 no-scrollbar">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              Secured by Blockchain · RelokaChain
            </p>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
              Bukti Smart Contract Escrow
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

        {/* Status Hero Card */}
        <div
          className={`rounded-2xl p-4 border ${
            isReleased
              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40'
              : 'border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isReleased ? (
                <Unlock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Lock className="h-5 w-5 text-[#2563EB] dark:text-blue-400" />
              )}
              <span className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] dark:text-slate-100">
                Status: {isReleased ? 'RELEASED' : 'LOCKED'}
              </span>
            </div>
            <span className="font-mono-code text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {network}
            </span>
          </div>

          <p className="mt-2 text-lg font-extrabold tabular-nums text-[#0F172A] dark:text-slate-100">
            {formatRupiah(order.totalPrice)}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {isReleased
              ? 'Dana telah diverifikasi tiba dengan aman dan dicairkan otomatis ke Mitra Driver.'
              : 'Dana terkunci aman di Smart Contract. Dana hanya cair ke Mitra Driver setelah Anda mengonfirmasi barang tiba.'}
          </p>
        </div>

        {/* Escrow State Timeline */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-3">
          <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
            Riwayat Verifikasi Smart Contract
          </p>

          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                Dana Dikunci di Escrow (LOCKED)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {order.escrowLockedAt || order.createdAt} · Block #{blockNum.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <FileCheck2
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                order.manifestHash ? 'text-emerald-500' : 'text-slate-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                Berita Acara Serah Terima (On-Chain Manifest)
              </p>
              <p className="font-mono-code truncate text-[11px] text-slate-500 dark:text-slate-400">
                {order.manifestHash
                  ? `Tersimpan · ${truncateHash(order.manifestHash)} (${order.manifestTimestamp})`
                  : 'Menunggu pencatatan kondisi barang saat muat'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ShieldCheck
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                isReleased ? 'text-emerald-500' : 'text-slate-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                Pencairan ke Mitra Driver (RELEASED)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isReleased
                  ? `${order.escrowReleasedAt || 'Selesai terverifikasi'} · 100% Aman`
                  : 'Otomatis cair saat konfirmasi selesai'}
              </p>
            </div>
          </div>
        </div>

        {/* Cryptographic Proof Details */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Order ID</span>
            <span className="font-mono-code font-bold text-[#0F172A] dark:text-slate-100">#{order.id}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Transaction Hash</span>
            <button
              type="button"
              onClick={() => handleCopy(txHash, 'tx')}
              className="font-mono-code flex items-center gap-1 font-bold text-[#2563EB] dark:text-blue-400"
            >
              {truncateHash(txHash)}
              {copiedKey === 'tx' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Smart Contract</span>
            <button
              type="button"
              onClick={() => handleCopy(contractAddr, 'contract')}
              className="font-mono-code flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300"
            >
              {truncateHash(contractAddr)}
              {copiedKey === 'contract' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Reward Web3</span>
            <span className="font-bold tabular-nums text-amber-600 dark:text-amber-400">
              +{order.rlkEarned || 25} RLK Token
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#0F172A] dark:bg-[#2563EB] text-sm font-bold text-white active:scale-[0.98]"
        >
          Tutup Bukti On-Chain
        </button>
      </div>
    </div>
  );
};
