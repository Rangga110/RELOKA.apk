import React from 'react';
import { FleetId } from '../types/reloka';

interface FleetIllustrationProps {
  fleetId: FleetId;
  className?: string;
}

export const FleetIllustration: React.FC<FleetIllustrationProps> = ({ fleetId, className = 'w-16 h-12' }) => {
  switch (fleetId) {
    case 'motor_box':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <ellipse cx="40" cy="49" rx="28" ry="3.5" fill="#E2E8F0" />
          {/* Delivery Box */}
          <rect x="14" y="14" width="22" height="19" rx="4" fill="#2563EB" />
          <rect x="17" y="17" width="16" height="4" rx="1.5" fill="#93C5FD" />
          <path d="M18 27H32" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Scooter Frame */}
          <path d="M22 36H48L56 23H48" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 33L42 26H52L59 37H24" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="2" strokeLinejoin="round" />
          {/* Handlebar */}
          <path d="M51 17L55 23" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="51" cy="16" r="2.5" fill="#F59E0B" />
          {/* Wheels */}
          <circle cx="24" cy="41" r="7" fill="#0F172A" />
          <circle cx="24" cy="41" r="3" fill="#CBD5E1" />
          <circle cx="58" cy="41" r="7" fill="#0F172A" />
          <circle cx="58" cy="41" r="3" fill="#CBD5E1" />
        </svg>
      );

    case 'blind_van':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <ellipse cx="40" cy="49" rx="33" ry="3.5" fill="#E2E8F0" />
          {/* Van Body */}
          <path
            d="M10 18C10 15.7909 11.7909 14 14 14H48C51.5 14 54.8 15.8 57 18.8L65 29C67.5 30.2 69 32.8 69 35.6V40C69 41.6569 67.6569 43 66 43H13C11.3431 43 10 41.6569 10 40V18Z"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2.2"
          />
          {/* Blue Cargo Stripe */}
          <rect x="11" y="29" width="38" height="7" fill="#2563EB" />
          <rect x="14" y="18" width="28" height="7" rx="2" fill="#EFF6FF" />
          {/* Cabin Window */}
          <path d="M47 18H53.5L61 27.5H47V18Z" fill="#BFDBFE" stroke="#1E293B" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Accent Amber Bumper */}
          <rect x="63" y="34" width="6" height="4" rx="1.5" fill="#F59E0B" />
          {/* Wheels */}
          <circle cx="22" cy="43" r="6.5" fill="#0F172A" />
          <circle cx="22" cy="43" r="2.8" fill="#E2E8F0" />
          <circle cx="57" cy="43" r="6.5" fill="#0F172A" />
          <circle cx="57" cy="43" r="2.8" fill="#E2E8F0" />
        </svg>
      );

    case 'pickup_bak':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <ellipse cx="40" cy="49" rx="34" ry="3.5" fill="#E2E8F0" />
          {/* Cargo Boxes in Pickup Bed */}
          <rect x="13" y="17" width="14" height="13" rx="2" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <rect x="28" y="14" width="13" height="16" rx="2" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
          {/* Pickup Bed */}
          <rect x="9" y="28" width="35" height="14" rx="2" fill="#2563EB" stroke="#1E293B" strokeWidth="2" />
          {/* Cabin */}
          <path
            d="M44 16H56C59.5 16 62.2 18.2 64 21.5L68.5 29C70 30.2 71 32 71 34V40C71 41.1046 70.1046 42 69 42H44V16Z"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M47.5 19.5H56L62 28H47.5V19.5Z" fill="#BFDBFE" stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="66" y="33" width="5" height="3.5" rx="1" fill="#F59E0B" />
          {/* Wheels */}
          <circle cx="21" cy="43" r="6.5" fill="#0F172A" />
          <circle cx="21" cy="43" r="2.8" fill="#E2E8F0" />
          <circle cx="59" cy="43" r="6.5" fill="#0F172A" />
          <circle cx="59" cy="43" r="2.8" fill="#E2E8F0" />
        </svg>
      );

    case 'truk_engkel':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <ellipse cx="40" cy="49" rx="35" ry="3.5" fill="#E2E8F0" />
          {/* Big Box Container */}
          <rect x="7" y="11" width="40" height="29" rx="3" fill="#2563EB" stroke="#1E293B" strokeWidth="2" />
          <path d="M13 18H39" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
          <path d="M13 24H31" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Truck Cabin */}
          <path
            d="M47 19H59C62.2 19 65 21 66.5 24L70.5 31C71.5 32.5 72 34 72 36V40C72 41.1046 71.1046 42 70 42H47V19Z"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M51 22.5H59L64.5 30H51V22.5Z" fill="#BFDBFE" stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Chassis */}
          <rect x="9" y="38" width="60" height="4" rx="1" fill="#334155" />
          {/* Wheels */}
          <circle cx="20" cy="43" r="6.5" fill="#0F172A" />
          <circle cx="20" cy="43" r="2.8" fill="#E2E8F0" />
          <circle cx="59" cy="43" r="6.5" fill="#0F172A" />
          <circle cx="59" cy="43" r="2.8" fill="#E2E8F0" />
        </svg>
      );
  }
};
