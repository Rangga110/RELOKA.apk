import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aiScanLogs,
  chatMessages,
  chatThreads,
  notifications,
  orders,
  savedAddresses,
  users,
  walletTransactions,
} from './schema.ts';
import {
  INITIAL_CHAT_THREADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_WALLET_HISTORY,
  PRIMARY_DRIVER,
  USER_AVATAR_URL,
} from '../data/relokaData.ts';
import type {
  ChatThread,
  DriverProfile,
  FloorOption,
  ManifestChecklistItem,
  NotificationItem,
  OrderRecord,
  OrderStatus,
  PaymentMethodId,
  SavedAddress,
  ServiceId,
  FleetId,
  UserProfile,
  WalletTransaction,
  Web3WalletState,
  BlockchainNetwork,
} from '../types/reloka.ts';

export interface RelokaBootstrapPayload {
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

function isDatabaseConfigured(): boolean {
  return Boolean(
    process.env.SQL_HOST && process.env.SQL_DB_NAME && process.env.SQL_USER
  );
}

interface MemoryUserRecord {
  id: number;
  uid: string;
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

declare global {
  var _relokaMemoryStore: Map<string, MemoryUserRecord> | undefined;
}

function getMemoryStore(): Map<string, MemoryUserRecord> {
  if (!global._relokaMemoryStore) {
    global._relokaMemoryStore = new Map<string, MemoryUserRecord>();
  }
  return global._relokaMemoryStore;
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getOrCreateMemoryUser(params: {
  uid: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
}): MemoryUserRecord {
  const store = getMemoryStore();
  const existing = store.get(params.uid);
  if (existing) {
    if (params.email) existing.userProfile.email = params.email;
    return existing;
  }

  const record: MemoryUserRecord = {
    id: store.size + 1,
    uid: params.uid,
    userProfile: {
      name: params.displayName || 'Raka Pratama',
      email: params.email || 'sobat.reloka@malang.id',
      phone: '0857-9012-3488',
      campusOrJob: 'Universitas Merdeka Malang (Unmer)',
      nimOrId: '23041000142',
      ktmVerified: true,
      avatarUrl: params.photoUrl || USER_AVATAR_URL,
    },
    driverProfile: cloneData(PRIMARY_DRIVER),
    walletBalance: 250000,
    relokaPoints: 1250,
    driverBalance: 645000,
    driverTripsToday: 3,
    web3Wallet: {
      connected: false,
      network: 'Polygon PoS',
      rlkBalance: 245,
    },
    walletHistory: cloneData(INITIAL_WALLET_HISTORY),
    notifications: cloneData(INITIAL_NOTIFICATIONS),
    savedAddresses: cloneData(INITIAL_SAVED_ADDRESSES),
    orders: cloneData(INITIAL_ORDERS),
    chatThreads: cloneData(INITIAL_CHAT_THREADS),
  };

  store.set(params.uid, record);
  return record;
}

function wrapDbError(context: string, error: unknown): never {
  console.error(`[DB] ${context}:`, error);
  throw new Error(`Operasi database gagal (${context}). Silakan coba lagi.`, {
    cause: error,
  });
}

function mapOrderRow(row: typeof orders.$inferSelect): OrderRecord {
  return {
    id: row.orderCode,
    createdAt: row.createdAtLabel,
    scheduledFor: row.scheduledFor ?? undefined,
    serviceId: row.serviceId as ServiceId,
    fleetId: row.fleetId as FleetId,
    pickup: row.pickup,
    dropoff: row.dropoff,
    pickupFloor: row.pickupFloor as FloorOption,
    dropoffFloor: row.dropoffFloor as FloorOption,
    distanceKm: row.distanceKm,
    durationMin: row.durationMin,
    helpersCount: row.helpersCount,
    packingBundle: row.packingBundle,
    insurance: row.insurance,
    cargoItems: row.cargoItems,
    cargoPhotoAttached: row.cargoPhotoAttached,
    driverNotes: row.driverNotes,
    voucherCode: row.voucherCode ?? undefined,
    discountAmount: row.discountAmount,
    paymentMethod: row.paymentMethod as PaymentMethodId,
    baseFare: row.baseFare,
    distanceFare: row.distanceFare,
    addonsFare: row.addonsFare,
    totalPrice: row.totalPrice,
    status: row.status as OrderStatus,
    driver: row.driver,
    rating: row.rating ?? undefined,
    tipAmount: row.tipAmount ?? undefined,
    reviewTags: row.reviewTags ?? undefined,
    escrowProtected: row.escrowProtected,
    escrowStatus: (row.escrowStatus as OrderRecord['escrowStatus']) ?? undefined,
    escrowTxHash: row.escrowTxHash ?? undefined,
    escrowContractAddress: row.escrowContractAddress ?? undefined,
    escrowNetwork: (row.escrowNetwork as BlockchainNetwork) ?? undefined,
    escrowBlockNumber: row.escrowBlockNumber ?? undefined,
    escrowLockedAt: row.escrowLockedAt ?? undefined,
    escrowReleasedAt: row.escrowReleasedAt ?? undefined,
    manifestHash: row.manifestHash ?? undefined,
    manifestTimestamp: row.manifestTimestamp ?? undefined,
    manifestChecklist: row.manifestChecklist ?? undefined,
    rlkEarned: row.rlkEarned,
  };
}

export async function getOrCreateRelokaUser(params: {
  uid: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
}) {
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, params.uid));

    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email: params.email || existing[0].email,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existing[0].id))
        .returning();
      return updated[0];
    }

    const defaultWeb3: Web3WalletState = {
      connected: false,
      network: 'Polygon PoS',
      rlkBalance: 245,
    };

    const inserted = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: params.email || 'sobat.reloka@malang.id',
        name: params.displayName || 'Raka Pratama',
        phone: '0857-9012-3488',
        campusOrJob: 'Universitas Merdeka Malang (Unmer)',
        nimOrId: '23041000142',
        ktmVerified: true,
        avatarUrl: params.photoUrl || USER_AVATAR_URL,
        walletBalance: 250000,
        relokaPoints: 1250,
        driverBalance: 645000,
        driverTripsToday: 3,
        driverProfile: PRIMARY_DRIVER,
        web3Wallet: defaultWeb3,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: params.email || 'sobat.reloka@malang.id', updatedAt: new Date() },
      })
      .returning();

    const userRow = inserted[0];

    // Seed initial user records once on creation
    const existingOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.userId, userRow.id));

    if (existingOrders.length === 0) {
      for (const addr of INITIAL_SAVED_ADDRESSES) {
        await db.insert(savedAddresses).values({
          userId: userRow.id,
          addressKey: addr.id,
          label: addr.label,
          locationId: addr.locationId,
          detail: addr.detail,
          floor: addr.floor,
        });
      }

      for (const ord of INITIAL_ORDERS) {
        await db.insert(orders).values({
          userId: userRow.id,
          orderCode: ord.id,
          createdAtLabel: ord.createdAt,
          scheduledFor: ord.scheduledFor ?? null,
          serviceId: ord.serviceId,
          fleetId: ord.fleetId,
          pickup: ord.pickup,
          dropoff: ord.dropoff,
          pickupFloor: ord.pickupFloor,
          dropoffFloor: ord.dropoffFloor,
          distanceKm: ord.distanceKm,
          durationMin: ord.durationMin,
          helpersCount: ord.helpersCount,
          packingBundle: ord.packingBundle,
          insurance: ord.insurance,
          cargoItems: ord.cargoItems,
          cargoPhotoAttached: ord.cargoPhotoAttached,
          driverNotes: ord.driverNotes,
          voucherCode: ord.voucherCode ?? null,
          discountAmount: ord.discountAmount,
          paymentMethod: ord.paymentMethod,
          baseFare: ord.baseFare,
          distanceFare: ord.distanceFare,
          addonsFare: ord.addonsFare,
          totalPrice: ord.totalPrice,
          status: ord.status,
          driver: ord.driver,
          rating: ord.rating ?? null,
          tipAmount: ord.tipAmount ?? null,
          reviewTags: ord.reviewTags ?? null,
          escrowProtected: ord.escrowProtected ?? true,
          escrowStatus: ord.escrowStatus ?? null,
          escrowTxHash: ord.escrowTxHash ?? null,
          escrowContractAddress: ord.escrowContractAddress ?? null,
          escrowNetwork: ord.escrowNetwork ?? null,
          escrowBlockNumber: ord.escrowBlockNumber ?? null,
          escrowLockedAt: ord.escrowLockedAt ?? null,
          escrowReleasedAt: ord.escrowReleasedAt ?? null,
          manifestHash: ord.manifestHash ?? null,
          manifestTimestamp: ord.manifestTimestamp ?? null,
          manifestChecklist: ord.manifestChecklist ?? null,
          rlkEarned: ord.rlkEarned ?? 25,
        });
      }

      for (const tx of INITIAL_WALLET_HISTORY) {
        await db.insert(walletTransactions).values({
          userId: userRow.id,
          txKey: tx.id,
          title: tx.title,
          dateLabel: tx.date,
          amount: tx.amount,
          type: tx.type,
        });
      }

      for (const notif of INITIAL_NOTIFICATIONS) {
        await db.insert(notifications).values({
          userId: userRow.id,
          notifKey: notif.id,
          title: notif.title,
          body: notif.body,
          timeLabel: notif.time,
          unread: notif.unread,
        });
      }

      for (const thread of INITIAL_CHAT_THREADS) {
        const [insertedThread] = await db
          .insert(chatThreads)
          .values({
            userId: userRow.id,
            threadKey: thread.id,
            name: thread.name,
            role: thread.role,
            plate: thread.plate ?? null,
            avatarUrl: thread.avatarUrl ?? null,
            online: thread.online,
            unread: thread.unread,
          })
          .returning();

        for (const msg of thread.messages) {
          await db.insert(chatMessages).values({
            threadId: insertedThread.id,
            messageKey: msg.id,
            sender: msg.sender,
            text: msg.text,
            timestampLabel: msg.timestamp,
          });
        }
      }
    }

    return userRow;
  } catch (error) {
    wrapDbError('getOrCreateRelokaUser', error);
  }
}

export async function getBootstrapData(
  uid: string,
  email: string,
  displayName?: string,
  photoUrl?: string
): Promise<RelokaBootstrapPayload> {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email, displayName, photoUrl });
    return {
      userProfile: cloneData(mem.userProfile),
      driverProfile: cloneData(mem.driverProfile),
      walletBalance: mem.walletBalance,
      relokaPoints: mem.relokaPoints,
      driverBalance: mem.driverBalance,
      driverTripsToday: mem.driverTripsToday,
      web3Wallet: cloneData(mem.web3Wallet),
      walletHistory: cloneData(mem.walletHistory),
      notifications: cloneData(mem.notifications),
      savedAddresses: cloneData(mem.savedAddresses),
      orders: cloneData(mem.orders),
      chatThreads: cloneData(mem.chatThreads),
    };
  }
  try {
    const userRow = await getOrCreateRelokaUser({ uid, email, displayName, photoUrl });

    const [addressRows, orderRows, txRows, notifRows, threadRows] = await Promise.all([
      db
        .select()
        .from(savedAddresses)
        .where(eq(savedAddresses.userId, userRow.id))
        .orderBy(desc(savedAddresses.id)),
      db
        .select()
        .from(orders)
        .where(eq(orders.userId, userRow.id))
        .orderBy(desc(orders.id)),
      db
        .select()
        .from(walletTransactions)
        .where(eq(walletTransactions.userId, userRow.id))
        .orderBy(desc(walletTransactions.id)),
      db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userRow.id))
        .orderBy(desc(notifications.id)),
      db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.userId, userRow.id))
        .orderBy(chatThreads.id),
    ]);

    const threadsWithMessages: ChatThread[] = [];
    for (const threadRow of threadRows) {
      const msgs = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.threadId, threadRow.id))
        .orderBy(chatMessages.id);

      threadsWithMessages.push({
        id: threadRow.threadKey,
        name: threadRow.name,
        role: threadRow.role,
        plate: threadRow.plate ?? undefined,
        avatarUrl: threadRow.avatarUrl ?? undefined,
        online: threadRow.online,
        unread: threadRow.unread,
        messages: msgs.map((m) => ({
          id: m.messageKey,
          sender: m.sender as 'user' | 'driver' | 'system',
          text: m.text,
          timestamp: m.timestampLabel,
        })),
      });
    }

    return {
      userProfile: {
        name: userRow.name,
        email: userRow.email,
        phone: userRow.phone,
        campusOrJob: userRow.campusOrJob,
        nimOrId: userRow.nimOrId,
        ktmVerified: userRow.ktmVerified,
        avatarUrl: userRow.avatarUrl,
      },
      driverProfile: userRow.driverProfile,
      walletBalance: userRow.walletBalance,
      relokaPoints: userRow.relokaPoints,
      driverBalance: userRow.driverBalance,
      driverTripsToday: userRow.driverTripsToday,
      web3Wallet: userRow.web3Wallet,
      walletHistory: txRows.map((tx) => ({
        id: tx.txKey,
        title: tx.title,
        date: tx.dateLabel,
        amount: tx.amount,
        type: tx.type as WalletTransaction['type'],
      })),
      notifications: notifRows.map((n) => ({
        id: n.notifKey,
        title: n.title,
        body: n.body,
        time: n.timeLabel,
        unread: n.unread,
      })),
      savedAddresses: addressRows.map((a) => ({
        id: a.addressKey,
        label: a.label,
        locationId: a.locationId,
        detail: a.detail,
        floor: a.floor as FloorOption,
      })),
      orders: orderRows.map(mapOrderRow),
      chatThreads: threadsWithMessages,
    };
  } catch (error) {
    wrapDbError('getBootstrapData', error);
  }
}

async function getUserRowByUid(uid: string) {
  const rows = await db.select().from(users).where(eq(users.uid, uid));
  if (rows.length === 0) {
    throw new Error('Akun pengguna tidak ditemukan.');
  }
  return rows[0];
}

export async function updateUserProfileInDb(uid: string, profile: UserProfile) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: profile.email });
    mem.userProfile = cloneData(profile);
    return cloneData(mem.userProfile);
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const [updated] = await db
      .update(users)
      .set({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        campusOrJob: profile.campusOrJob,
        nimOrId: profile.nimOrId,
        ktmVerified: profile.ktmVerified,
        avatarUrl: profile.avatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id))
      .returning();
    return updated;
  } catch (error) {
    wrapDbError('updateUserProfileInDb', error);
  }
}

export async function updateDriverProfileInDb(uid: string, driverProfile: DriverProfile) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.driverProfile = cloneData(driverProfile);
    mem.chatThreads = mem.chatThreads.map((t) =>
      t.id === 'thread-budi'
        ? {
            ...t,
            name: driverProfile.name,
            plate: driverProfile.plate,
            role: `Mitra Driver · ${driverProfile.plate}`,
          }
        : t
    );
    return cloneData(driverProfile);
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db
      .update(users)
      .set({
        driverProfile,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id));

    await db
      .update(chatThreads)
      .set({
        name: driverProfile.name,
        plate: driverProfile.plate,
        role: `Mitra Driver · ${driverProfile.plate}`,
        updatedAt: new Date(),
      })
      .where(and(eq(chatThreads.userId, userRow.id), eq(chatThreads.threadKey, 'thread-budi')));

    return driverProfile;
  } catch (error) {
    wrapDbError('updateDriverProfileInDb', error);
  }
}

export async function topUpWalletInDb(uid: string, amount: number) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.walletBalance += amount;
    const tx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      title: 'Isi Saldo RelokaPay Instan',
      date: 'Baru saja',
      amount,
      type: 'topup',
    };
    mem.walletHistory.unshift(tx);
    return { walletBalance: mem.walletBalance, transaction: tx };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const nextBalance = userRow.walletBalance + amount;
    const txKey = `tx-${Date.now()}`;

    await db
      .update(users)
      .set({ walletBalance: nextBalance, updatedAt: new Date() })
      .where(eq(users.id, userRow.id));

    const [tx] = await db
      .insert(walletTransactions)
      .values({
        userId: userRow.id,
        txKey,
        title: 'Isi Saldo RelokaPay Instan',
        dateLabel: 'Baru saja',
        amount,
        type: 'topup',
      })
      .returning();

    return {
      walletBalance: nextBalance,
      transaction: {
        id: tx.txKey,
        title: tx.title,
        date: tx.dateLabel,
        amount: tx.amount,
        type: tx.type as WalletTransaction['type'],
      },
    };
  } catch (error) {
    wrapDbError('topUpWalletInDb', error);
  }
}

export async function redeemRelokaPointsInDb(uid: string, cost: number) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    if (mem.relokaPoints < cost) {
      throw new Error('RelokaPoints tidak mencukupi.');
    }
    mem.relokaPoints -= cost;
    mem.walletBalance += 15000;
    const tx: WalletTransaction = {
      id: `tx-pts-${Date.now()}`,
      title: `Tukar ${cost} RelokaPoints`,
      date: 'Baru saja',
      amount: 15000,
      type: 'cashback',
    };
    mem.walletHistory.unshift(tx);
    return {
      relokaPoints: mem.relokaPoints,
      walletBalance: mem.walletBalance,
      transaction: tx,
    };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    if (userRow.relokaPoints < cost) {
      throw new Error('RelokaPoints tidak mencukupi.');
    }
    const nextPoints = userRow.relokaPoints - cost;
    const nextBalance = userRow.walletBalance + 15000;
    const txKey = `tx-pts-${Date.now()}`;

    await db
      .update(users)
      .set({
        relokaPoints: nextPoints,
        walletBalance: nextBalance,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id));

    const [tx] = await db
      .insert(walletTransactions)
      .values({
        userId: userRow.id,
        txKey,
        title: `Tukar ${cost} RelokaPoints`,
        dateLabel: 'Baru saja',
        amount: 15000,
        type: 'cashback',
      })
      .returning();

    return {
      relokaPoints: nextPoints,
      walletBalance: nextBalance,
      transaction: {
        id: tx.txKey,
        title: tx.title,
        date: tx.dateLabel,
        amount: tx.amount,
        type: tx.type as WalletTransaction['type'],
      },
    };
  } catch (error) {
    wrapDbError('redeemRelokaPointsInDb', error);
  }
}

export async function redeemRlkTokensInDb(uid: string, cost: number) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    if (mem.web3Wallet.rlkBalance < cost) {
      throw new Error('Saldo RLK Token tidak mencukupi.');
    }
    mem.web3Wallet = {
      ...mem.web3Wallet,
      rlkBalance: mem.web3Wallet.rlkBalance - cost,
    };
    mem.walletBalance += 15000;
    const tx: WalletTransaction = {
      id: `tx-rlk-${Date.now()}`,
      title: `Tukar ${cost} RLK Token`,
      date: 'Baru saja',
      amount: 15000,
      type: 'cashback',
    };
    mem.walletHistory.unshift(tx);
    return {
      web3Wallet: cloneData(mem.web3Wallet),
      walletBalance: mem.walletBalance,
      transaction: tx,
    };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    if (userRow.web3Wallet.rlkBalance < cost) {
      throw new Error('Saldo RLK Token tidak mencukupi.');
    }
    const nextWeb3: Web3WalletState = {
      ...userRow.web3Wallet,
      rlkBalance: userRow.web3Wallet.rlkBalance - cost,
    };
    const nextBalance = userRow.walletBalance + 15000;
    const txKey = `tx-rlk-${Date.now()}`;

    await db
      .update(users)
      .set({
        web3Wallet: nextWeb3,
        walletBalance: nextBalance,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id));

    const [tx] = await db
      .insert(walletTransactions)
      .values({
        userId: userRow.id,
        txKey,
        title: `Tukar ${cost} RLK Token`,
        dateLabel: 'Baru saja',
        amount: 15000,
        type: 'cashback',
      })
      .returning();

    return {
      web3Wallet: nextWeb3,
      walletBalance: nextBalance,
      transaction: {
        id: tx.txKey,
        title: tx.title,
        date: tx.dateLabel,
        amount: tx.amount,
        type: tx.type as WalletTransaction['type'],
      },
    };
  } catch (error) {
    wrapDbError('redeemRlkTokensInDb', error);
  }
}

export async function updateWeb3WalletInDb(uid: string, web3Wallet: Web3WalletState) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.web3Wallet = cloneData(web3Wallet);
    return cloneData(mem.web3Wallet);
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db
      .update(users)
      .set({ web3Wallet, updatedAt: new Date() })
      .where(eq(users.id, userRow.id));
    return web3Wallet;
  } catch (error) {
    wrapDbError('updateWeb3WalletInDb', error);
  }
}

export async function withdrawDriverBalanceInDb(uid: string, amount: number) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.driverBalance = Math.max(0, mem.driverBalance - amount);
    return mem.driverBalance;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const nextBalance = Math.max(0, userRow.driverBalance - amount);
    await db
      .update(users)
      .set({ driverBalance: nextBalance, updatedAt: new Date() })
      .where(eq(users.id, userRow.id));
    return nextBalance;
  } catch (error) {
    wrapDbError('withdrawDriverBalanceInDb', error);
  }
}

export async function addSavedAddressInDb(uid: string, addr: SavedAddress) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.savedAddresses.unshift(cloneData(addr));
    return addr;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db.insert(savedAddresses).values({
      userId: userRow.id,
      addressKey: addr.id,
      label: addr.label,
      locationId: addr.locationId,
      detail: addr.detail,
      floor: addr.floor,
    });
    return addr;
  } catch (error) {
    wrapDbError('addSavedAddressInDb', error);
  }
}

export async function deleteSavedAddressInDb(uid: string, addressKey: string) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.savedAddresses = mem.savedAddresses.filter((a) => a.id !== addressKey);
    return;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db
      .delete(savedAddresses)
      .where(
        and(eq(savedAddresses.userId, userRow.id), eq(savedAddresses.addressKey, addressKey))
      );
  } catch (error) {
    wrapDbError('deleteSavedAddressInDb', error);
  }
}

export async function createOrderInDb(uid: string, order: OrderRecord) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    let newTx: WalletTransaction | null = null;
    if (order.paymentMethod === 'relokapay') {
      mem.walletBalance = Math.max(0, mem.walletBalance - order.totalPrice);
      newTx = {
        id: `tx-${Date.now()}`,
        title: `Pembayaran Order #${order.id}`,
        date: 'Baru saja',
        amount: -order.totalPrice,
        type: 'payment',
      };
      mem.walletHistory.unshift(newTx);
    }
    const created: OrderRecord = {
      ...cloneData(order),
      driver: cloneData(mem.driverProfile || order.driver),
    };
    mem.orders.unshift(created);
    if (order.status !== 'scheduled') {
      const thread = mem.chatThreads.find((t) => t.id === 'thread-budi');
      if (thread) {
        thread.unread += 1;
        thread.messages.push({
          id: `m-${Date.now()}`,
          sender: 'driver',
          text: `Pesanan #${order.id} diterima! Saya segera menuju ${order.pickup.name.split(' (')[0]} ya.`,
          timestamp: 'Baru saja',
        });
      }
    }
    return {
      order: cloneData(created),
      walletBalance: mem.walletBalance,
      transaction: newTx,
    };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    let nextWalletBalance = userRow.walletBalance;
    let newTx: WalletTransaction | null = null;

    if (order.paymentMethod === 'relokapay') {
      nextWalletBalance = Math.max(0, userRow.walletBalance - order.totalPrice);
      await db
        .update(users)
        .set({ walletBalance: nextWalletBalance, updatedAt: new Date() })
        .where(eq(users.id, userRow.id));

      const txKey = `tx-${Date.now()}`;
      const [insertedTx] = await db
        .insert(walletTransactions)
        .values({
          userId: userRow.id,
          txKey,
          title: `Pembayaran Order #${order.id}`,
          dateLabel: 'Baru saja',
          amount: -order.totalPrice,
          type: 'payment',
        })
        .returning();

      newTx = {
        id: insertedTx.txKey,
        title: insertedTx.title,
        date: insertedTx.dateLabel,
        amount: insertedTx.amount,
        type: insertedTx.type as WalletTransaction['type'],
      };
    }

    const driverToUse = userRow.driverProfile || order.driver;
    const [insertedOrder] = await db
      .insert(orders)
      .values({
        userId: userRow.id,
        orderCode: order.id,
        createdAtLabel: order.createdAt,
        scheduledFor: order.scheduledFor ?? null,
        serviceId: order.serviceId,
        fleetId: order.fleetId,
        pickup: order.pickup,
        dropoff: order.dropoff,
        pickupFloor: order.pickupFloor,
        dropoffFloor: order.dropoffFloor,
        distanceKm: order.distanceKm,
        durationMin: order.durationMin,
        helpersCount: order.helpersCount,
        packingBundle: order.packingBundle,
        insurance: order.insurance,
        cargoItems: order.cargoItems,
        cargoPhotoAttached: order.cargoPhotoAttached,
        driverNotes: order.driverNotes,
        voucherCode: order.voucherCode ?? null,
        discountAmount: order.discountAmount,
        paymentMethod: order.paymentMethod,
        baseFare: order.baseFare,
        distanceFare: order.distanceFare,
        addonsFare: order.addonsFare,
        totalPrice: order.totalPrice,
        status: order.status,
        driver: driverToUse,
        escrowProtected: order.escrowProtected ?? true,
        escrowStatus: order.escrowStatus ?? null,
        escrowTxHash: order.escrowTxHash ?? null,
        escrowContractAddress: order.escrowContractAddress ?? null,
        escrowNetwork: order.escrowNetwork ?? null,
        escrowBlockNumber: order.escrowBlockNumber ?? null,
        escrowLockedAt: order.escrowLockedAt ?? null,
        rlkEarned: order.rlkEarned ?? 25,
      })
      .returning();

    if (order.status !== 'scheduled') {
      const threads = await db
        .select()
        .from(chatThreads)
        .where(
          and(eq(chatThreads.userId, userRow.id), eq(chatThreads.threadKey, 'thread-budi'))
        );

      if (threads.length > 0) {
        const welcomeText = `Pesanan #${order.id} diterima! Saya segera menuju ${order.pickup.name.split(' (')[0]} ya.`;
        await db.insert(chatMessages).values({
          threadId: threads[0].id,
          messageKey: `m-${Date.now()}`,
          sender: 'driver',
          text: welcomeText,
          timestampLabel: 'Baru saja',
        });
        await db
          .update(chatThreads)
          .set({ unread: threads[0].unread + 1, updatedAt: new Date() })
          .where(eq(chatThreads.id, threads[0].id));
      }
    }

    return {
      order: mapOrderRow(insertedOrder),
      walletBalance: nextWalletBalance,
      transaction: newTx,
    };
  } catch (error) {
    wrapDbError('createOrderInDb', error);
  }
}

export async function updateOrderStatusInDb(
  uid: string,
  orderCode: string,
  status: OrderStatus
) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    const target = mem.orders.find((o) => o.id === orderCode);
    if (!target) {
      throw new Error('Pesanan tidak ditemukan.');
    }
    if (status === 'completed' && target.status !== 'completed') {
      mem.driverBalance += Math.round(target.totalPrice * 0.85);
      mem.driverTripsToday += 1;
    }
    target.status = status;
    return {
      order: cloneData(target),
      driverBalance: mem.driverBalance,
      driverTripsToday: mem.driverTripsToday,
    };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const existing = await db
      .select()
      .from(orders)
      .where(and(eq(orders.userId, userRow.id), eq(orders.orderCode, orderCode)));

    if (existing.length === 0) {
      throw new Error('Pesanan tidak ditemukan.');
    }

    const current = existing[0];
    let nextDriverBalance = userRow.driverBalance;
    let nextDriverTrips = userRow.driverTripsToday;

    if (status === 'completed' && current.status !== 'completed') {
      nextDriverBalance += Math.round(current.totalPrice * 0.85);
      nextDriverTrips += 1;
      await db
        .update(users)
        .set({
          driverBalance: nextDriverBalance,
          driverTripsToday: nextDriverTrips,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userRow.id));
    }

    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, current.id))
      .returning();

    return {
      order: mapOrderRow(updated),
      driverBalance: nextDriverBalance,
      driverTripsToday: nextDriverTrips,
    };
  } catch (error) {
    wrapDbError('updateOrderStatusInDb', error);
  }
}

export async function saveOrderManifestInDb(
  uid: string,
  orderCode: string,
  manifestHash: string,
  checklist: ManifestChecklistItem[]
) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    const target = mem.orders.find((o) => o.id === orderCode);
    if (!target) {
      throw new Error('Pesanan tidak ditemukan.');
    }
    target.manifestHash = manifestHash;
    target.manifestTimestamp = 'Baru saja · Terverifikasi';
    target.manifestChecklist = cloneData(checklist);
    mem.web3Wallet = {
      ...mem.web3Wallet,
      rlkBalance: mem.web3Wallet.rlkBalance + 10,
    };
    return {
      order: cloneData(target),
      web3Wallet: cloneData(mem.web3Wallet),
    };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const [updated] = await db
      .update(orders)
      .set({
        manifestHash,
        manifestTimestamp: 'Baru saja · Terverifikasi',
        manifestChecklist: checklist,
      })
      .where(and(eq(orders.userId, userRow.id), eq(orders.orderCode, orderCode)))
      .returning();

    if (!updated) {
      throw new Error('Pesanan tidak ditemukan.');
    }

    const nextWeb3: Web3WalletState = {
      ...userRow.web3Wallet,
      rlkBalance: userRow.web3Wallet.rlkBalance + 10,
    };

    await db
      .update(users)
      .set({ web3Wallet: nextWeb3, updatedAt: new Date() })
      .where(eq(users.id, userRow.id));

    return {
      order: mapOrderRow(updated),
      web3Wallet: nextWeb3,
    };
  } catch (error) {
    wrapDbError('saveOrderManifestInDb', error);
  }
}

export async function completeOrderWithReviewInDb(
  uid: string,
  orderCode: string,
  payload: { rating: number; tipAmount: number; tags: string[] }
) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    const target = mem.orders.find((o) => o.id === orderCode);
    if (!target) {
      throw new Error('Pesanan tidak ditemukan.');
    }
    const earnedRlk = target.rlkEarned || 25;
    target.status = 'completed';
    target.rating = payload.rating;
    target.tipAmount = payload.tipAmount;
    target.reviewTags = [...payload.tags];
    if (target.escrowProtected) {
      target.escrowStatus = 'RELEASED';
      target.escrowReleasedAt = 'Baru saja · Terverifikasi';
    }
    let tipTx: WalletTransaction | null = null;
    if (payload.tipAmount > 0 && mem.walletBalance >= payload.tipAmount) {
      mem.walletBalance -= payload.tipAmount;
      tipTx = {
        id: `tx-tip-${Date.now()}`,
        title: `Tip Driver Order #${orderCode}`,
        date: 'Baru saja',
        amount: -payload.tipAmount,
        type: 'payment',
      };
      mem.walletHistory.unshift(tipTx);
    }
    mem.relokaPoints += 150;
    mem.web3Wallet = {
      ...mem.web3Wallet,
      rlkBalance: mem.web3Wallet.rlkBalance + earnedRlk,
    };
    return {
      order: cloneData(target),
      walletBalance: mem.walletBalance,
      relokaPoints: mem.relokaPoints,
      web3Wallet: cloneData(mem.web3Wallet),
      tipTransaction: tipTx,
      earnedRlk,
    };
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const existing = await db
      .select()
      .from(orders)
      .where(and(eq(orders.userId, userRow.id), eq(orders.orderCode, orderCode)));

    if (existing.length === 0) {
      throw new Error('Pesanan tidak ditemukan.');
    }

    const target = existing[0];
    const earnedRlk = target.rlkEarned || 25;

    const [updatedOrder] = await db
      .update(orders)
      .set({
        status: 'completed',
        rating: payload.rating,
        tipAmount: payload.tipAmount,
        reviewTags: payload.tags,
        escrowStatus: target.escrowProtected ? 'RELEASED' : target.escrowStatus,
        escrowReleasedAt: target.escrowProtected
          ? 'Baru saja · Terverifikasi'
          : target.escrowReleasedAt,
      })
      .where(eq(orders.id, target.id))
      .returning();

    let nextWalletBalance = userRow.walletBalance;
    let tipTx: WalletTransaction | null = null;

    if (payload.tipAmount > 0 && userRow.walletBalance >= payload.tipAmount) {
      nextWalletBalance -= payload.tipAmount;
      const [insertedTx] = await db
        .insert(walletTransactions)
        .values({
          userId: userRow.id,
          txKey: `tx-tip-${Date.now()}`,
          title: `Tip Driver Order #${orderCode}`,
          dateLabel: 'Baru saja',
          amount: -payload.tipAmount,
          type: 'payment',
        })
        .returning();

      tipTx = {
        id: insertedTx.txKey,
        title: insertedTx.title,
        date: insertedTx.dateLabel,
        amount: insertedTx.amount,
        type: insertedTx.type as WalletTransaction['type'],
      };
    }

    const nextPoints = userRow.relokaPoints + 150;
    const nextWeb3: Web3WalletState = {
      ...userRow.web3Wallet,
      rlkBalance: userRow.web3Wallet.rlkBalance + earnedRlk,
    };

    await db
      .update(users)
      .set({
        walletBalance: nextWalletBalance,
        relokaPoints: nextPoints,
        web3Wallet: nextWeb3,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id));

    return {
      order: mapOrderRow(updatedOrder),
      walletBalance: nextWalletBalance,
      relokaPoints: nextPoints,
      web3Wallet: nextWeb3,
      tipTransaction: tipTx,
      earnedRlk,
    };
  } catch (error) {
    wrapDbError('completeOrderWithReviewInDb', error);
  }
}

export async function cancelScheduledOrderInDb(uid: string, orderCode: string) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.orders = mem.orders.filter((o) => o.id !== orderCode);
    return;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db
      .delete(orders)
      .where(and(eq(orders.userId, userRow.id), eq(orders.orderCode, orderCode)));
  } catch (error) {
    wrapDbError('cancelScheduledOrderInDb', error);
  }
}

export async function appendChatMessageInDb(
  uid: string,
  threadKey: string,
  sender: 'user' | 'driver' | 'system',
  text: string,
  timestampLabel: string
) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    const thread = mem.chatThreads.find((t) => t.id === threadKey);
    if (!thread) {
      throw new Error('Percakapan tidak ditemukan.');
    }
    const msg = {
      id: `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender,
      text,
      timestamp: timestampLabel,
    };
    thread.messages.push(msg);
    if (sender === 'driver') {
      thread.unread += 1;
    }
    return msg;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    const threads = await db
      .select()
      .from(chatThreads)
      .where(and(eq(chatThreads.userId, userRow.id), eq(chatThreads.threadKey, threadKey)));

    if (threads.length === 0) {
      throw new Error('Percakapan tidak ditemukan.');
    }

    const threadRow = threads[0];
    const messageKey = `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const [inserted] = await db
      .insert(chatMessages)
      .values({
        threadId: threadRow.id,
        messageKey,
        sender,
        text,
        timestampLabel,
      })
      .returning();

    await db
      .update(chatThreads)
      .set({ updatedAt: new Date() })
      .where(eq(chatThreads.id, threadRow.id));

    return {
      id: inserted.messageKey,
      sender: inserted.sender as 'user' | 'driver' | 'system',
      text: inserted.text,
      timestamp: inserted.timestampLabel,
    };
  } catch (error) {
    wrapDbError('appendChatMessageInDb', error);
  }
}

export async function markThreadReadInDb(uid: string, threadKey: string) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    const thread = mem.chatThreads.find((t) => t.id === threadKey);
    if (thread) thread.unread = 0;
    return;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db
      .update(chatThreads)
      .set({ unread: 0 })
      .where(and(eq(chatThreads.userId, userRow.id), eq(chatThreads.threadKey, threadKey)));
  } catch (error) {
    wrapDbError('markThreadReadInDb', error);
  }
}

export async function markAllNotificationsReadInDb(uid: string) {
  if (!isDatabaseConfigured()) {
    const mem = getOrCreateMemoryUser({ uid, email: '' });
    mem.notifications = mem.notifications.map((n) => ({ ...n, unread: false }));
    return;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db
      .update(notifications)
      .set({ unread: false })
      .where(eq(notifications.userId, userRow.id));
  } catch (error) {
    wrapDbError('markAllNotificationsReadInDb', error);
  }
}

export async function logAIScanInDb(
  uid: string,
  mode: 'room_scan' | 'route_insight' | 'chat',
  summary: string,
  recommendedFleet?: string,
  payload?: Record<string, unknown>
) {
  if (!isDatabaseConfigured()) {
    return;
  }
  try {
    const userRow = await getUserRowByUid(uid);
    await db.insert(aiScanLogs).values({
      userId: userRow.id,
      mode,
      summary,
      recommendedFleet: recommendedFleet ?? null,
      payload: payload ?? null,
    });
  } catch (error) {
    wrapDbError('logAIScanInDb', error);
  }
}
