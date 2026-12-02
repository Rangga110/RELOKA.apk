import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type {
  DriverProfile,
  MalangLocation,
  ManifestChecklistItem,
  Web3WalletState,
} from '../types/reloka.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  campusOrJob: text('campus_or_job').notNull(),
  nimOrId: text('nim_or_id').notNull(),
  ktmVerified: boolean('ktm_verified').notNull().default(true),
  avatarUrl: text('avatar_url').notNull(),
  walletBalance: integer('wallet_balance').notNull().default(250000),
  relokaPoints: integer('reloka_points').notNull().default(1250),
  driverBalance: integer('driver_balance').notNull().default(645000),
  driverTripsToday: integer('driver_trips_today').notNull().default(3),
  driverProfile: jsonb('driver_profile').$type<DriverProfile>().notNull(),
  web3Wallet: jsonb('web3_wallet').$type<Web3WalletState>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const savedAddresses = pgTable('saved_addresses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  addressKey: text('address_key').notNull(),
  label: text('label').notNull(),
  locationId: text('location_id').notNull(),
  detail: text('detail').notNull(),
  floor: text('floor').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  orderCode: text('order_code').notNull(),
  createdAtLabel: text('created_at_label').notNull(),
  scheduledFor: text('scheduled_for'),
  serviceId: text('service_id').notNull(),
  fleetId: text('fleet_id').notNull(),
  pickup: jsonb('pickup').$type<MalangLocation>().notNull(),
  dropoff: jsonb('dropoff').$type<MalangLocation>().notNull(),
  pickupFloor: text('pickup_floor').notNull(),
  dropoffFloor: text('dropoff_floor').notNull(),
  distanceKm: doublePrecision('distance_km').notNull(),
  durationMin: integer('duration_min').notNull(),
  helpersCount: integer('helpers_count').notNull().default(0),
  packingBundle: boolean('packing_bundle').notNull().default(false),
  insurance: boolean('insurance').notNull().default(true),
  cargoItems: jsonb('cargo_items').$type<string[]>().notNull(),
  cargoPhotoAttached: boolean('cargo_photo_attached').notNull().default(false),
  driverNotes: text('driver_notes').notNull(),
  voucherCode: text('voucher_code'),
  discountAmount: integer('discount_amount').notNull().default(0),
  paymentMethod: text('payment_method').notNull(),
  baseFare: integer('base_fare').notNull(),
  distanceFare: integer('distance_fare').notNull(),
  addonsFare: integer('addons_fare').notNull(),
  totalPrice: integer('total_price').notNull(),
  status: text('status').notNull(),
  driver: jsonb('driver').$type<DriverProfile>().notNull(),
  rating: integer('rating'),
  tipAmount: integer('tip_amount'),
  reviewTags: jsonb('review_tags').$type<string[]>(),
  escrowProtected: boolean('escrow_protected').notNull().default(true),
  escrowStatus: text('escrow_status'),
  escrowTxHash: text('escrow_tx_hash'),
  escrowContractAddress: text('escrow_contract_address'),
  escrowNetwork: text('escrow_network'),
  escrowBlockNumber: integer('escrow_block_number'),
  escrowLockedAt: text('escrow_locked_at'),
  escrowReleasedAt: text('escrow_released_at'),
  manifestHash: text('manifest_hash'),
  manifestTimestamp: text('manifest_timestamp'),
  manifestChecklist: jsonb('manifest_checklist').$type<ManifestChecklistItem[]>(),
  rlkEarned: integer('rlk_earned').notNull().default(25),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const walletTransactions = pgTable('wallet_transactions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  txKey: text('tx_key').notNull(),
  title: text('title').notNull(),
  dateLabel: text('date_label').notNull(),
  amount: integer('amount').notNull(),
  type: text('type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const chatThreads = pgTable('chat_threads', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  threadKey: text('thread_key').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  plate: text('plate'),
  avatarUrl: text('avatar_url'),
  online: boolean('online').notNull().default(true),
  unread: integer('unread').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  threadId: integer('thread_id')
    .references(() => chatThreads.id, { onDelete: 'cascade' })
    .notNull(),
  messageKey: text('message_key').notNull(),
  sender: text('sender').notNull(),
  text: text('text').notNull(),
  timestampLabel: text('timestamp_label').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  notifKey: text('notif_key').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  timeLabel: text('time_label').notNull(),
  unread: boolean('unread').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const aiScanLogs = pgTable('ai_scan_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  mode: text('mode').notNull(),
  summary: text('summary').notNull(),
  recommendedFleet: text('recommended_fleet'),
  payload: jsonb('payload').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Drizzle Relations
export const usersRelations = relations(users, ({ many }) => ({
  savedAddresses: many(savedAddresses),
  orders: many(orders),
  walletTransactions: many(walletTransactions),
  chatThreads: many(chatThreads),
  notifications: many(notifications),
  aiScanLogs: many(aiScanLogs),
}));

export const savedAddressesRelations = relations(savedAddresses, ({ one }) => ({
  user: one(users, {
    fields: [savedAddresses.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

export const walletTransactionsRelations = relations(walletTransactions, ({ one }) => ({
  user: one(users, {
    fields: [walletTransactions.userId],
    references: [users.id],
  }),
}));

export const chatThreadsRelations = relations(chatThreads, ({ one, many }) => ({
  user: one(users, {
    fields: [chatThreads.userId],
    references: [users.id],
  }),
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  thread: one(chatThreads, {
    fields: [chatMessages.threadId],
    references: [chatThreads.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const aiScanLogsRelations = relations(aiScanLogs, ({ one }) => ({
  user: one(users, {
    fields: [aiScanLogs.userId],
    references: [users.id],
  }),
}));
