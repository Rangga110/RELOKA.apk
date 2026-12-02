/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Bot, Loader2, RefreshCw } from 'lucide-react';
import {
  INITIAL_CHAT_THREADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_WALLET_HISTORY,
  MALANG_LOCATIONS,
  PRIMARY_DRIVER,
  USER_AVATAR_URL,
  formatRupiah,
} from './data/relokaData';
import {
  AppMode,
  BlockchainNetwork,
  ChatMessage,
  ChatThread,
  DriverProfile,
  DriverTabId,
  FleetId,
  MalangLocation,
  ManifestChecklistItem,
  NotificationItem,
  OrderRecord,
  OrderStatus,
  SavedAddress,
  ServiceId,
  TabId,
  UserProfile,
  WalletTransaction,
  Web3WalletState,
} from './types/reloka';
import { useAuth } from './context/AuthContext';
import { apiFetch } from './lib/apiClient';
import { DeviceShell } from './components/DeviceShell';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { BookingFlowModal } from './components/BookingFlowModal';
import { LiveTrackingScreen } from './components/LiveTrackingScreen';
import { OrdersScreen } from './components/OrdersScreen';
import { ChatScreen } from './components/ChatScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { VolumeCalculatorModal } from './components/VolumeCalculatorModal';
import { DriverModeView } from './components/DriverModeView';
import { RelokaAIScannerModal } from './components/RelokaAIScannerModal';
import { RelokaAIChatModal } from './components/RelokaAIChatModal';

interface BookingPreset {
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
}

interface BootstrapResponse {
  userProfile: UserProfile;
  driverProfile: DriverProfile;
  walletBalance: number;
  relokaPoints: number;
  driverBalance: number;
  driverTripsToday: number;
  web3Wallet: Web3WalletState;
  walletHistory: WalletTransaction[];
  notifications: NotificationItem[];
  savedAddresses: SavedAddress[];
  orders: OrderRecord[];
  chatThreads: ChatThread[];
}

export default function App() {
  const { user, loading: authLoading, authError, signInWithGoogle, signOut } = useAuth();

  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string>('');

  const [appMode, setAppMode] = useState<AppMode>('user');
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [driverTab, setDriverTab] = useState<DriverTabId>('jobs');
  const [currentLocation, setCurrentLocation] = useState<MalangLocation>(MALANG_LOCATIONS[0]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Raka Pratama',
    email: 'raka.pratama@unmer.ac.id',
    phone: '0857-9012-3488',
    campusOrJob: 'Universitas Merdeka Malang (Unmer)',
    nimOrId: '23041000142',
    ktmVerified: true,
    avatarUrl: USER_AVATAR_URL,
  });
  const [driverProfile, setDriverProfile] = useState<DriverProfile>(PRIMARY_DRIVER);
  const [driverBalance, setDriverBalance] = useState<number>(645000);
  const [driverTripsToday, setDriverTripsToday] = useState<number>(3);
  const [walletBalance, setWalletBalance] = useState<number>(250000);
  const [walletHistory, setWalletHistory] = useState<WalletTransaction[]>(INITIAL_WALLET_HISTORY);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeChatThreadId, setActiveChatThreadId] = useState<string | null>(null);
  const [relokaPoints, setRelokaPoints] = useState<number>(1250);
  const [web3Wallet, setWeb3Wallet] = useState<Web3WalletState>({
    connected: false,
    network: 'Polygon PoS',
    rlkBalance: 245,
  });
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(INITIAL_SAVED_ADDRESSES);

  // Flow overlays
  const [bookingPreset, setBookingPreset] = useState<BookingPreset | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [isVolumeCalcOpen, setIsVolumeCalcOpen] = useState<boolean>(false);
  const [isAIScannerOpen, setIsAIScannerOpen] = useState<boolean>(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState<boolean>(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [globalToast, setGlobalToast] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setGlobalToast(msg);
    setTimeout(() => setGlobalToast(''), 2800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const loadBootstrap = useCallback(async () => {
    if (!user) return;
    setIsDataLoading(true);
    setDataError('');
    try {
      const data = await apiFetch<BootstrapResponse>('/api/bootstrap');
      setUserProfile(data.userProfile);
      setDriverProfile(data.driverProfile);
      setWalletBalance(data.walletBalance);
      setRelokaPoints(data.relokaPoints);
      setDriverBalance(data.driverBalance);
      setDriverTripsToday(data.driverTripsToday);
      setWeb3Wallet(data.web3Wallet);
      setWalletHistory(data.walletHistory);
      setNotifications(data.notifications);
      setSavedAddresses(data.savedAddresses);
      setOrders(data.orders);
      setChatThreads(data.chatThreads);
    } catch (err: any) {
      setDataError(err?.message || 'Gagal memuat data akun. Silakan coba lagi.');
    } finally {
      setIsDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadBootstrap();
    }
  }, [user, loadBootstrap]);

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      showToast(next ? 'Mode Gelap diaktifkan' : 'Mode Terang diaktifkan');
      return next;
    });
  };

  const activeOrder =
    orders.find(
      (o) =>
        o.status === 'searching' ||
        o.status === 'pickup' ||
        o.status === 'loading' ||
        o.status === 'transit'
    ) || null;

  const trackingOrder = orders.find((o) => o.id === trackingOrderId) || null;

  const handleTopUp = async (amount: number) => {
    try {
      const res = await apiFetch<{
        walletBalance: number;
        transaction: WalletTransaction;
      }>('/api/wallet/topup', {
        method: 'POST',
        body: JSON.stringify({ amount }),
      });
      setWalletBalance(res.walletBalance);
      setWalletHistory((prev) => [res.transaction, ...prev]);
      showToast(`Saldo RelokaPay bertambah ${formatRupiah(amount)}`);
    } catch (err: any) {
      showToast(err?.message || 'Gagal mengisi saldo RelokaPay');
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await apiFetch('/api/notifications/read-all', { method: 'POST' });
    } catch {
      // Non-blocking notification read sync
    }
  };

  const handleStartBooking = (preset?: BookingPreset) => {
    setBookingPreset({
      pickupId: currentLocation.id,
      ...preset,
    });
    setIsBookingOpen(true);
  };

  const handleConfirmOrder = async (newOrder: OrderRecord) => {
    try {
      const res = await apiFetch<{
        order: OrderRecord;
        walletBalance: number;
        transaction: WalletTransaction | null;
      }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ ...newOrder, driver: driverProfile }),
      });

      setWalletBalance(res.walletBalance);
      if (res.transaction) {
        setWalletHistory((prev) => [res.transaction!, ...prev]);
      }
      setOrders((prev) => [res.order, ...prev]);
      setIsBookingOpen(false);
      setBookingPreset(null);

      if (res.order.status === 'scheduled') {
        setActiveTab('orders');
        showToast(`Pindahan terjadwal #${res.order.id} berhasil dibuat!`);
      } else {
        setTrackingOrderId(res.order.id);
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === 'thread-budi'
              ? {
                  ...t,
                  unread: t.unread + 1,
                  messages: [
                    ...t.messages,
                    {
                      id: `m-${Date.now()}`,
                      sender: 'driver',
                      text: `Pesanan #${res.order.id} diterima! Saya segera menuju ${res.order.pickup.name.split(' (')[0]} ya.`,
                      timestamp: 'Baru saja',
                    },
                  ],
                }
              : t
          )
        );
      }
    } catch (err: any) {
      showToast(err?.message || 'Gagal menyimpan pesanan baru.');
    }
  };

  const handleUpdateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        const res = await apiFetch<{
          order: OrderRecord;
          driverBalance: number;
          driverTripsToday: number;
        }>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        });

        setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
        setDriverBalance(res.driverBalance);
        setDriverTripsToday(res.driverTripsToday);
      } catch (err: any) {
        showToast(err?.message || 'Gagal memperbarui status pesanan.');
      }
    },
    [showToast]
  );

  const handleSaveManifest = async (
    orderId: string,
    manifestHash: string,
    checklist: ManifestChecklistItem[]
  ) => {
    try {
      const res = await apiFetch<{
        order: OrderRecord;
        web3Wallet: Web3WalletState;
      }>(`/api/orders/${encodeURIComponent(orderId)}/manifest`, {
        method: 'PUT',
        body: JSON.stringify({ manifestHash, checklist }),
      });

      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      setWeb3Wallet(res.web3Wallet);
      showToast('Berita Acara Digital tercatat On-Chain! +10 RLK Token.');
    } catch (err: any) {
      showToast(err?.message || 'Gagal mencatat Berita Acara Digital.');
    }
  };

  const handleCompleteWithReview = async (
    orderId: string,
    rating: number,
    tipAmount: number,
    tags: string[]
  ) => {
    try {
      const res = await apiFetch<{
        order: OrderRecord;
        walletBalance: number;
        relokaPoints: number;
        web3Wallet: Web3WalletState;
        tipTransaction: WalletTransaction | null;
        earnedRlk: number;
      }>(`/api/orders/${encodeURIComponent(orderId)}/complete`, {
        method: 'POST',
        body: JSON.stringify({ rating, tipAmount, tags }),
      });

      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      setWalletBalance(res.walletBalance);
      setRelokaPoints(res.relokaPoints);
      setWeb3Wallet(res.web3Wallet);
      if (res.tipTransaction) {
        setWalletHistory((prev) => [res.tipTransaction!, ...prev]);
      }
      setTrackingOrderId(null);
      setActiveTab('orders');
      showToast(`Escrow cair! +150 RelokaPoints & +${res.earnedRlk} RLK Token.`);
    } catch (err: any) {
      showToast(err?.message || 'Gagal menyelesaikan pesanan.');
    }
  };

  const handleCancelScheduled = async (orderId: string) => {
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
      });
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast(`Jadwal pindahan #${orderId} dibatalkan.`);
    } catch (err: any) {
      showToast(err?.message || 'Gagal membatalkan jadwal.');
    }
  };

  const handleSelectChatThread = async (threadId: string | null) => {
    setActiveChatThreadId(threadId);
    if (threadId) {
      setChatThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t))
      );
      try {
        await apiFetch(`/api/chat/${encodeURIComponent(threadId)}/read`, {
          method: 'POST',
        });
      } catch {
        // Non-blocking read receipt
      }
    }
  };

  const handleSendChatMessage = async (threadId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    try {
      const savedMsg = await apiFetch<ChatMessage>(
        `/api/chat/${encodeURIComponent(threadId)}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ sender: 'user', text, timestamp: nowTime }),
        }
      );

      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [...t.messages, savedMsg],
              }
            : t
        )
      );
    } catch (err: any) {
      showToast(err?.message || 'Gagal mengirim pesan.');
    }
  };

  const handleSendDriverChatMessage = async (text: string) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    try {
      const savedMsg = await apiFetch<ChatMessage>('/api/chat/thread-budi/messages', {
        method: 'POST',
        body: JSON.stringify({ sender: 'driver', text, timestamp: nowTime }),
      });

      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === 'thread-budi'
            ? {
                ...t,
                unread: t.unread + 1,
                messages: [...t.messages, savedMsg],
              }
            : t
        )
      );
    } catch (err: any) {
      showToast(err?.message || 'Gagal mengirim pesan mitra.');
    }
  };

  const handleRedeemPoints = async (cost: number) => {
    try {
      const res = await apiFetch<{
        relokaPoints: number;
        walletBalance: number;
        transaction: WalletTransaction;
      }>('/api/wallet/redeem-points', {
        method: 'POST',
        body: JSON.stringify({ cost }),
      });
      setRelokaPoints(res.relokaPoints);
      setWalletBalance(res.walletBalance);
      setWalletHistory((prev) => [res.transaction, ...prev]);
    } catch (err: any) {
      showToast(err?.message || 'Gagal menukar RelokaPoints.');
    }
  };

  const handleRedeemRlk = async (cost: number) => {
    try {
      const res = await apiFetch<{
        web3Wallet: Web3WalletState;
        walletBalance: number;
        transaction: WalletTransaction;
      }>('/api/wallet/redeem-rlk', {
        method: 'POST',
        body: JSON.stringify({ cost }),
      });
      setWeb3Wallet(res.web3Wallet);
      setWalletBalance(res.walletBalance);
      setWalletHistory((prev) => [res.transaction, ...prev]);
      showToast('100 RLK berhasil ditukar menjadi Rp 15.000!');
    } catch (err: any) {
      showToast(err?.message || 'Gagal menukar RLK Token.');
    }
  };

  const handleUpdateWeb3 = async (nextState: Web3WalletState, toastMessage: string) => {
    setWeb3Wallet(nextState);
    try {
      await apiFetch('/api/wallet/web3', {
        method: 'PUT',
        body: JSON.stringify(nextState),
      });
      showToast(toastMessage);
    } catch (err: any) {
      showToast(err?.message || 'Gagal memperbarui pengaturan Web3.');
    }
  };

  const unreadChatCount = chatThreads.reduce((acc, t) => acc + t.unread, 0);
  const activeOrderCount = orders.filter(
    (o) =>
      o.status === 'searching' ||
      o.status === 'pickup' ||
      o.status === 'loading' ||
      o.status === 'transit'
  ).length;

  const overlayContent = isAIScannerOpen ? (
    <RelokaAIScannerModal
      onClose={() => setIsAIScannerOpen(false)}
      onApplyScanResult={({ fleetId, quantities, cargoChips }) => {
        setIsAIScannerOpen(false);
        handleStartBooking({
          fleetId,
          serviceId: fleetId === 'pickup_bak' || fleetId === 'truk_engkel' ? 'apartemen' : 'kost',
          cargoItems: cargoChips,
          volumeQuantities: quantities,
          recommendedByAI: true,
          cargoPhotoAttached: true,
        });
      }}
    />
  ) : isAIChatOpen ? (
    <RelokaAIChatModal
      onClose={() => setIsAIChatOpen(false)}
      onOpenAIScanner={() => {
        setIsAIChatOpen(false);
        setIsAIScannerOpen(true);
      }}
      onStartQuickBooking={(preset) => {
        setIsAIChatOpen(false);
        handleStartBooking({
          serviceId: 'kost',
          ...preset,
        });
      }}
    />
  ) : isVolumeCalcOpen ? (
    <VolumeCalculatorModal
      onClose={() => setIsVolumeCalcOpen(false)}
      onApplyRecommendation={({ fleetId, quantities, cargoChips }) => {
        setIsVolumeCalcOpen(false);
        handleStartBooking({
          fleetId,
          serviceId: fleetId === 'pickup_bak' || fleetId === 'truk_engkel' ? 'apartemen' : 'kost',
          cargoItems: cargoChips,
          volumeQuantities: quantities,
          recommendedByCalc: true,
        });
      }}
    />
  ) : isBookingOpen ? (
    <BookingFlowModal
      initialPreset={bookingPreset || undefined}
      walletBalance={walletBalance}
      onTopUpQuick={handleTopUp}
      onClose={() => setIsBookingOpen(false)}
      onConfirmOrder={handleConfirmOrder}
    />
  ) : trackingOrder ? (
    <LiveTrackingScreen
      order={trackingOrder}
      onUpdateStatus={handleUpdateOrderStatus}
      onSaveManifest={handleSaveManifest}
      onCompleteWithReview={handleCompleteWithReview}
      onOpenChatWithDriver={() => {
        setTrackingOrderId(null);
        setActiveTab('chat');
        void handleSelectChatThread('thread-budi');
      }}
      onClose={() => setTrackingOrderId(null)}
    />
  ) : null;

  const customerThread =
    chatThreads.find((t) => t.id === 'thread-budi') || chatThreads[0];

  const handleSwitchMode = (mode: AppMode) => {
    setAppMode(mode);
    setIsBookingOpen(false);
    setIsVolumeCalcOpen(false);
    setIsAIScannerOpen(false);
    setIsAIChatOpen(false);
    setTrackingOrderId(null);
    showToast(
      mode === 'driver'
        ? 'Beralih ke Mode Mitra Driver RELOKA'
        : 'Beralih ke Mode User RELOKA'
    );
  };

  const showFloatingAI =
    Boolean(user) &&
    !isDataLoading &&
    appMode === 'user' &&
    activeTab !== 'chat' &&
    !isBookingOpen &&
    !isVolumeCalcOpen &&
    !isAIScannerOpen &&
    !isAIChatOpen &&
    !trackingOrder;

  return (
    <DeviceShell
      appMode={appMode}
      onSwitchMode={handleSwitchMode}
      isDarkMode={isDarkMode}
      onToggleDarkMode={handleToggleDarkMode}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        if (tab !== 'chat') setActiveChatThreadId(null);
      }}
      driverTab={driverTab}
      onDriverTabChange={setDriverTab}
      unreadChatCount={unreadChatCount}
      activeOrderCount={activeOrderCount}
      driverPendingJobCount={activeOrderCount > 0 ? activeOrderCount : 1}
      hideBottomNav={
        !user ||
        isDataLoading ||
        (appMode === 'user' && Boolean(activeTab === 'chat' && activeChatThreadId))
      }
      floatingAction={
        showFloatingAI ? (
          <button
            type="button"
            onClick={() => setIsAIChatOpen(true)}
            aria-label="Tanya RelokaAI"
            className="absolute right-4 bottom-[80px] z-20 flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] to-indigo-600 px-3.5 text-xs font-extrabold text-white shadow-lg shadow-blue-600/30 transition-transform hover:scale-[1.02] active:scale-95"
          >
            <Bot className="h-4 w-4" />
            Tanya RelokaAI
          </button>
        ) : null
      }
      overlay={
        <>
          {user && appMode === 'user' ? overlayContent : null}
          {globalToast && (
            <div className="pointer-events-none absolute top-11 left-4 right-4 z-50 rounded-2xl bg-[#0F172A] dark:bg-slate-800 border border-transparent dark:border-slate-700 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg">
              {globalToast}
            </div>
          )}
        </>
      }
    >
      {authLoading ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Menyiapkan sesi akun RELOKA...
          </p>
        </div>
      ) : !user ? (
        <LoginScreen
          onSignIn={signInWithGoogle}
          loading={authLoading}
          error={authError}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
        />
      ) : isDataLoading ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Memuat data pindahan dan dompet RelokaPay...
          </p>
        </div>
      ) : (
        <>
          {dataError && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="truncate font-medium">{dataError}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadBootstrap()}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                <RefreshCw className="h-3 w-3" />
                Coba Lagi
              </button>
            </div>
          )}

          {appMode === 'driver' ? (
            <DriverModeView
              driverTab={driverTab}
              driverProfile={driverProfile}
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              onUpdateDriverProfile={async (updated) => {
                try {
                  const saved = await apiFetch<DriverProfile>('/api/driver/profile', {
                    method: 'PUT',
                    body: JSON.stringify(updated),
                  });
                  setDriverProfile(saved);
                  setChatThreads((prev) =>
                    prev.map((t) =>
                      t.id === 'thread-budi'
                        ? {
                            ...t,
                            name: saved.name,
                            plate: saved.plate,
                            role: `Mitra Driver · ${saved.plate}`,
                          }
                        : t
                    )
                  );
                  showToast('Profil Mitra Driver diperbarui');
                } catch (err: any) {
                  showToast(err?.message || 'Gagal memperbarui profil mitra.');
                }
              }}
              userProfile={userProfile}
              orders={orders}
              onAcceptOrCreateSampleOrder={async (sampleOrder) => {
                try {
                  const res = await apiFetch<{ order: OrderRecord }>('/api/orders', {
                    method: 'POST',
                    body: JSON.stringify({ ...sampleOrder, driver: driverProfile }),
                  });
                  setOrders((prev) => [res.order, ...prev]);
                  showToast(`Order #${res.order.id} diterima! Menuju lokasi jemput.`);
                } catch (err: any) {
                  showToast(err?.message || 'Gagal menerima pesanan.');
                }
              }}
              onUpdateOrderStatus={(orderId, status) => {
                void handleUpdateOrderStatus(orderId, status);
                if (status === 'completed') {
                  showToast(`Pengantaran #${orderId} selesai! Saldo mitra bertambah.`);
                }
              }}
              driverBalance={driverBalance}
              driverTripsToday={driverTripsToday}
              onWithdrawEarnings={async (amt, bank) => {
                try {
                  const res = await apiFetch<{ driverBalance: number }>('/api/driver/withdraw', {
                    method: 'POST',
                    body: JSON.stringify({ amount: amt }),
                  });
                  setDriverBalance(res.driverBalance);
                  showToast(`Penarikan ${formatRupiah(amt)} ke ${bank.split(' ·')[0]} diproses!`);
                } catch (err: any) {
                  showToast(err?.message || 'Gagal memproses penarikan saldo.');
                }
              }}
              customerChatThread={customerThread}
              onSendDriverMessage={handleSendDriverChatMessage}
              onSwitchToUserMode={() => handleSwitchMode('user')}
            />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  currentLocation={currentLocation}
                  onLocationChange={(loc) => {
                    setCurrentLocation(loc);
                    showToast(`Lokasi diubah ke ${loc.name.split(' (')[0]}`);
                  }}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={handleToggleDarkMode}
                  walletBalance={walletBalance}
                  walletHistory={walletHistory}
                  onTopUp={handleTopUp}
                  notifications={notifications}
                  onMarkAllRead={handleMarkAllRead}
                  activeOrder={activeOrder}
                  onOpenTracking={() => activeOrder && setTrackingOrderId(activeOrder.id)}
                  onStartBooking={handleStartBooking}
                  onOpenVolumeCalculator={() => setIsVolumeCalcOpen(true)}
                  onOpenAIScanner={() => setIsAIScannerOpen(true)}
                />
              )}

              {activeTab === 'orders' && (
                <OrdersScreen
                  orders={orders}
                  onTrackOrder={(order) => setTrackingOrderId(order.id)}
                  onRebookOrder={(preset) => handleStartBooking(preset)}
                  onCancelScheduled={handleCancelScheduled}
                />
              )}

              {activeTab === 'chat' && (
                <ChatScreen
                  threads={chatThreads}
                  activeThreadId={activeChatThreadId}
                  onSelectThread={handleSelectChatThread}
                  onSendMessage={handleSendChatMessage}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileScreen
                  userProfile={userProfile}
                  onUpdateProfile={async (updated) => {
                    try {
                      const saved = await apiFetch<UserProfile>('/api/profile', {
                        method: 'PUT',
                        body: JSON.stringify(updated),
                      });
                      setUserProfile(saved);
                      showToast('Profil akun berhasil disimpan!');
                    } catch (err: any) {
                      showToast(err?.message || 'Gagal menyimpan profil akun.');
                    }
                  }}
                  onSwitchToDriverMode={() => handleSwitchMode('driver')}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={handleToggleDarkMode}
                  relokaPoints={relokaPoints}
                  onRedeemPoints={(cost) => void handleRedeemPoints(cost)}
                  web3Wallet={web3Wallet}
                  onConnectWallet={(provider) =>
                    void handleUpdateWeb3(
                      {
                        ...web3Wallet,
                        connected: true,
                        provider,
                        address: '0x71C...9A4F',
                      },
                      `${provider} terhubung ke RelokaChain!`
                    )
                  }
                  onDisconnectWallet={() =>
                    void handleUpdateWeb3(
                      {
                        ...web3Wallet,
                        connected: false,
                        provider: undefined,
                        address: undefined,
                      },
                      'Koneksi wallet Web3 diputus.'
                    )
                  }
                  onSwitchWeb3Network={(net: BlockchainNetwork) =>
                    void handleUpdateWeb3(
                      { ...web3Wallet, network: net },
                      `Jaringan Web3 dialihkan ke ${net}`
                    )
                  }
                  onRedeemRlk={handleRedeemRlk}
                  savedAddresses={savedAddresses}
                  onAddAddress={async (addr) => {
                    try {
                      const saved = await apiFetch<SavedAddress>('/api/addresses', {
                        method: 'POST',
                        body: JSON.stringify(addr),
                      });
                      setSavedAddresses((prev) => [saved, ...prev]);
                      showToast(`Alamat "${saved.label}" disimpan`);
                    } catch (err: any) {
                      showToast(err?.message || 'Gagal menyimpan alamat.');
                    }
                  }}
                  onDeleteAddress={async (id) => {
                    try {
                      await apiFetch(`/api/addresses/${encodeURIComponent(id)}`, {
                        method: 'DELETE',
                      });
                      setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
                    } catch (err: any) {
                      showToast(err?.message || 'Gagal menghapus alamat.');
                    }
                  }}
                  onBookFromAddress={(locationId) =>
                    handleStartBooking({ pickupId: locationId, serviceId: 'kost' })
                  }
                  onOpenSupportChat={() => {
                    setActiveTab('chat');
                    void handleSelectChatThread('thread-cs');
                  }}
                  onSignOut={() => void signOut()}
                />
              )}
            </>
          )}
        </>
      )}
    </DeviceShell>
  );
}
