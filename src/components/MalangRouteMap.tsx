import React from 'react';
import { MalangLocation, OrderStatus } from '../types/reloka';
import { MALANG_LOCATIONS } from '../data/relokaData';

interface MalangRouteMapProps {
  pickup: MalangLocation;
  dropoff: MalangLocation;
  distanceKm: number;
  durationMin: number;
  trackingStatus?: OrderStatus;
  compact?: boolean;
}

export const MalangRouteMap: React.FC<MalangRouteMapProps> = ({
  pickup,
  dropoff,
  distanceKm,
  durationMin,
  trackingStatus,
  compact = false,
}) => {
  // Curved Bezier control point for realistic Malang street path
  const midX = (pickup.x + dropoff.x) / 2;
  const midY = (pickup.y + dropoff.y) / 2;
  const dx = dropoff.x - pickup.x;
  const dy = dropoff.y - pickup.y;
  const ctrlX = midX - dy * 0.18;
  const ctrlY = midY + dx * 0.14;

  const pathD = `M ${pickup.x} ${pickup.y} Q ${ctrlX} ${ctrlY} ${dropoff.x} ${dropoff.y}`;

  // Calculate vehicle position along Quadratic Bezier curve based on trackingStatus
  const getProgressT = () => {
    switch (trackingStatus) {
      case 'searching':
        return 0;
      case 'pickup':
        return 0.12;
      case 'loading':
        return 0.04;
      case 'transit':
        return 0.62;
      case 'completed':
        return 1;
      default:
        return -1;
    }
  };

  const t = getProgressT();
  const vehicleX =
    t >= 0 ? (1 - t) * (1 - t) * pickup.x + 2 * (1 - t) * t * ctrlX + t * t * dropoff.x : 0;
  const vehicleY =
    t >= 0 ? (1 - t) * (1 - t) * pickup.y + 2 * (1 - t) * t * ctrlY + t * t * dropoff.y : 0;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#EFF5FB] dark:bg-slate-900 ${
        compact ? 'h-40' : 'h-48'
      }`}
    >
      <svg
        viewBox="0 0 340 200"
        className="h-full w-full select-none"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Peta rute Malang dari ${pickup.name} ke ${dropoff.name}`}
      >
        <defs>
          <pattern id="malang-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
          </pattern>
        </defs>

        {/* Base urban map */}
        <rect width="340" height="200" fill="#F1F5F9" />
        <rect width="340" height="200" fill="url(#malang-grid)" />

        {/* Green parks / campus zones (UB, Alun-alun, Velodrome Sawojajar) */}
        <circle cx="136" cy="90" r="24" fill="#DCFCE7" opacity="0.7" />
        <circle cx="178" cy="128" r="14" fill="#DCFCE7" opacity="0.7" />
        <rect x="260" y="106" width="38" height="32" rx="10" fill="#DCFCE7" opacity="0.6" />

        {/* Sungai Brantas */}
        <path
          d="M 35 0 C 75 55, 130 70, 155 110 C 175 142, 162 175, 192 205"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Major Malang Arterial Roads */}
        {/* Jl. Soekarno-Hatta - Jl. A. Yani */}
        <path d="M 40 42 L 162 52 L 236 56 L 320 40" stroke="#FFFFFF" strokeWidth="5.5" fill="none" />
        {/* Jl. MT Haryono - Sumbersari - Dieng - Sukun */}
        <path d="M 52 44 L 92 66 L 132 94 L 96 132 L 120 168 L 132 200" stroke="#FFFFFF" strokeWidth="5" fill="none" />
        {/* Klojen - Sawojajar */}
        <path d="M 132 94 L 178 128 L 278 124 L 335 128" stroke="#FFFFFF" strokeWidth="5" fill="none" />
        {/* Blimbing - Klojen */}
        <path d="M 236 56 L 195 102 L 178 128 L 152 195" stroke="#FFFFFF" strokeWidth="4.5" fill="none" />

        {/* Subtle road outlines */}
        <path d="M 40 42 L 162 52 L 236 56 L 320 40" stroke="#CBD5E1" strokeWidth="0.7" fill="none" />
        <path d="M 132 94 L 178 128 L 278 124 L 335 128" stroke="#CBD5E1" strokeWidth="0.7" fill="none" />

        {/* Subtle landmark dots */}
        {MALANG_LOCATIONS.map((loc) => {
          const isEndpoint = loc.id === pickup.id || loc.id === dropoff.id;
          if (isEndpoint) return null;
          return (
            <g key={loc.id} opacity="0.65">
              <circle cx={loc.x} cy={loc.y} r="2.2" fill="#94A3B8" />
              <text
                x={loc.x}
                y={loc.y - 5}
                textAnchor="middle"
                fontSize="6.5"
                fontWeight="600"
                fill="#64748B"
              >
                {loc.name.split(' ')[0]}
              </text>
            </g>
          );
        })}

        {/* Route Path Shadow */}
        <path
          d={pathD}
          fill="none"
          stroke="#93C5FD"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Route Path */}
        <path
          d={pathD}
          fill="none"
          stroke="#2563EB"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={trackingStatus ? undefined : '6 4'}
        />

        {/* Pickup Marker */}
        <g transform={`translate(${pickup.x}, ${pickup.y})`}>
          {trackingStatus === 'searching' && (
            <circle r="16" fill="#2563EB" opacity="0.2" className="animate-ping" />
          )}
          <circle r="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
          <circle r="3" fill="#2563EB" />
          <rect
            x="-26"
            y="-22"
            width="52"
            height="13"
            rx="4"
            fill="#0F172A"
            opacity="0.9"
          />
          <text x="0" y="-13" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#FFFFFF">
            JEMPUT
          </text>
        </g>

        {/* Dropoff Marker */}
        <g transform={`translate(${dropoff.x}, ${dropoff.y})`}>
          <circle r="8" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="3" />
          <circle r="3" fill="#F59E0B" />
          <rect
            x="-26"
            y="11"
            width="52"
            height="13"
            rx="4"
            fill="#F59E0B"
          />
          <text x="0" y="20" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#0F172A">
            TUJUAN
          </text>
        </g>

        {/* Live Driver Marker */}
        {t >= 0 && trackingStatus !== 'searching' && (
          <g transform={`translate(${vehicleX}, ${vehicleY})`}>
            <circle r="11" fill="#2563EB" opacity="0.22" />
            <circle r="7.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
            <path
              d="M -3.5 1.5 L -3.5 -1.5 L 1.5 -1.5 L 3.5 0.5 L 3.5 1.5 Z"
              fill="#FFFFFF"
            />
          </g>
        )}
      </svg>

      {/* Top Left City Context */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-lg bg-white/95 px-2.5 py-1 shadow-sm backdrop-blur-sm border border-slate-200/80">
        <span className="text-[11px] font-semibold text-slate-700">Kota Malang, Jawa Timur</span>
      </div>

      {/* Bottom Right Distance & ETA Overlay */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 flex items-center gap-2 rounded-xl bg-slate-900/90 px-3 py-1.5 text-white shadow-md backdrop-blur-sm">
        <span className="text-xs font-bold tabular-nums text-amber-400">{distanceKm} km</span>
        <span className="text-slate-400 text-xs" aria-hidden="true">·</span>
        <span className="text-xs font-semibold tabular-nums">~{durationMin} mnt</span>
      </div>
    </div>
  );
};
