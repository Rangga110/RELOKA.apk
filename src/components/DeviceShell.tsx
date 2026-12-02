import React from 'react';
import {
  Home,
  ClipboardList,
  MessageCircle,
  User,
  Wifi,
  Battery,
  Truck,
  Wallet,
  Briefcase,
  Sun,
  Moon,
} from 'lucide-react';
import { AppMode, DriverTabId, TabId } from '../types/reloka';

interface DeviceShellProps {
  appMode: AppMode;
  onSwitchMode: (mode: AppMode) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  driverTab: DriverTabId;
  onDriverTabChange: (tab: DriverTabId) => void;
  unreadChatCount: number;
  activeOrderCount: number;
  driverPendingJobCount: number;
  hideBottomNav?: boolean;
  children: React.ReactNode;
  overlay?: React.ReactNode;
  floatingAction?: React.ReactNode;
}

export const DeviceShell: React.FC<DeviceShellProps> = ({
  appMode,
  onSwitchMode,
  isDarkMode,
  onToggleDarkMode,
  activeTab,
  onTabChange,
  driverTab,
  onDriverTabChange,
  unreadChatCount,
  activeOrderCount,
  driverPendingJobCount,
  hideBottomNav = false,
  children,
  overlay,
  floatingAction,
}) => {
  const userNavItems: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'orders', label: 'Pesanan', icon: ClipboardList, badge: activeOrderCount },
    { id: 'chat', label: 'Chat', icon: MessageCircle, badge: unreadChatCount },
    { id: 'profile', label: 'Akun', icon: User },
  ];

  const driverNavItems: {
    id: DriverTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'jobs', label: 'Orderan', icon: Briefcase, badge: driverPendingJobCount },
    { id: 'earnings', label: 'Dompet', icon: Wallet },
    { id: 'chat', label: 'Chat', icon: MessageCircle, badge: unreadChatCount },
    { id: 'driver_profile', label: 'Mitra', icon: Truck },
  ];

  return (
    <div className="min-h-screen w-full bg-[#EEF2F7] dark:bg-slate-950 transition-colors sm:flex sm:flex-col sm:items-center sm:justify-center sm:py-5 sm:px-6">
      {/* Presentation Role + Theme Switcher above Phone Frame on Desktop */}
      <div className="hidden sm:flex items-center gap-2 mb-3">
        <div className="flex items-center gap-1.5 rounded-2xl bg-white dark:bg-slate-900 p-1.5 shadow-sm border border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onSwitchMode('user')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
              appMode === 'user'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Mode User
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('driver')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
              appMode === 'driver'
                ? 'bg-[#0F172A] dark:bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            Mode Mitra Driver
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          className="flex h-11 items-center gap-1.5 rounded-2xl bg-white dark:bg-slate-900 px-3.5 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm border border-slate-200/80 dark:border-slate-800 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          {isDarkMode ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              Terang
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-slate-600" />
              Gelap
            </>
          )}
        </button>
      </div>

      {/* Centered 390x844 Mobile Device Frame on Desktop; Full Screen on Mobile */}
      <div className="relative mx-auto flex h-screen w-full flex-col overflow-hidden bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 sm:h-[844px] sm:w-[390px] sm:rounded-[44px] sm:border-[8px] sm:border-slate-900 dark:sm:border-slate-800 sm:shadow-[0_28px_70px_-15px_rgba(15,23,42,0.38)]">
        {/* Subtle Phone Status Bar */}
        <div
          className={`relative z-20 flex h-8 shrink-0 items-center justify-between px-6 pt-1 text-[11px] font-semibold select-none ${
            appMode === 'driver'
              ? 'bg-[#0F172A] text-white'
              : 'bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100'
          }`}
        >
          <span className="tabular-nums">09:42</span>
          <div
            className={`hidden sm:block h-4 w-24 rounded-full ${
              appMode === 'driver' ? 'bg-slate-800' : 'bg-slate-900 dark:bg-slate-800'
            }`}
            aria-hidden="true"
          />
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold">5G</span>
            <Wifi className="h-3.5 w-3.5" />
            <Battery className="h-4 w-4" />
          </div>
        </div>

        {/* Scrollable Screen Body */}
        <div className="relative flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
          {children}
        </div>

        {/* Glassmorphism Bottom Navigation Bar */}
        {!hideBottomNav && appMode === 'user' && (
          <nav
            aria-label="Navigasi utama RELOKA"
            className="relative z-30 grid h-[68px] shrink-0 grid-cols-4 items-center border-t border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/90 px-2 pb-1 backdrop-blur-md"
          >
            {userNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl transition-colors active:scale-95 ${
                    isActive
                      ? 'text-[#2563EB] dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <Icon
                      className={`h-5 w-5 transition-transform ${
                        isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'
                      }`}
                    />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[9px] font-bold tabular-nums text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`mt-1 text-[11px] whitespace-nowrap shrink-0 ${
                      isActive ? 'font-bold text-[#2563EB] dark:text-blue-400' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {!hideBottomNav && appMode === 'driver' && (
          <nav
            aria-label="Navigasi Mitra Driver RELOKA"
            className="relative z-30 grid h-[68px] shrink-0 grid-cols-4 items-center border-t border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-2 pb-1 backdrop-blur-md"
          >
            {driverNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = driverTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onDriverTabChange(item.id)}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl transition-colors active:scale-95 ${
                    isActive
                      ? 'text-[#0F172A] dark:text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <Icon
                      className={`h-5 w-5 transition-transform ${
                        isActive ? 'stroke-[2.4] text-[#2563EB] dark:text-blue-400' : 'stroke-[1.9]'
                      }`}
                    />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[9px] font-bold tabular-nums text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`mt-1 text-[11px] whitespace-nowrap shrink-0 ${
                      isActive ? 'font-bold text-[#0F172A] dark:text-white' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Floating Action (e.g., Tanya RelokaAI) */}
        {floatingAction}

        {/* Modal / Full-screen Flow Overlay inside Mobile Frame */}
        {overlay}
      </div>
    </div>
  );
};
