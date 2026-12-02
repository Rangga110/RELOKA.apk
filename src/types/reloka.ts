export type AppMode = 'user' | 'driver';

export type TabId = 'home' | 'orders' | 'chat' | 'profile';

export type DriverTabId = 'jobs' | 'earnings' | 'chat' | 'driver_profile';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  campusOrJob: string;
  nimOrId: string;
  ktmVerified: boolean;
  avatarUrl: string;
}

export type ServiceId = 'kost' | 'apartemen' | 'barang_besar' | 'packing';

export type FleetId = 'motor_box' | 'blind_van' | 'pickup_bak' | 'truk_engkel';

export type FloorOption =
  | 'Lantai 1 (Akses Mudah)'
  | 'Lantai 2 Tanpa Lift'
  | 'Lantai 3+ Tanpa Lift'
  | 'Apartemen (Ada Lift)';

export type PaymentMethodId = 'relokapay' | 'qris' | 'ewallet' | 'va' | 'tunai';

export type OrderStatus = 'searching' | 'pickup' | 'loading' | 'transit' | 'completed' | 'scheduled';

export type EscrowStatus = 'LOCKED' | 'RELEASED';

export type BlockchainNetwork = 'Polygon PoS' | 'Base L2';

export interface ManifestChecklistItem {
  item: string;
  condition: 'Baik & Utuh' | 'Perlu Hati-hati';
  verified: boolean;
}

export interface MalangLocation {
  id: string;
  name: string;
  area: string;
  address: string;
  x: number; // SVG map coordinate 0..340
  y: number; // SVG map coordinate 0..200
  lat: number;
  lng: number;
}

export interface FleetOption {
  id: FleetId;
  name: string;
  shortName: string;
  maxWeight: string;
  dimensions: string;
  description: string;
  basePrice: number;
  perKmRate: number;
  etaMinutes: number;
  recommendedFor: string;
}

export interface ServiceOption {
  id: ServiceId;
  title: string;
  subtitle: string;
  vehicleLabel: string;
  defaultFleet: FleetId;
  defaultPacking: boolean;
  defaultHelpers: number;
  accentBg: string;
  accentText: string;
}

export interface VoucherItem {
  code: string;
  title: string;
  description: string;
  discountType: 'flat' | 'percent';
  amount: number;
  maxDiscount?: number;
  minOrder: number;
}

export interface PromoBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  voucherCode: string;
  imageUrl: string;
  gradientClass: string;
}

export interface PopularRoute {
  id: string;
  fromId: string;
  toId: string;
  fromLabel: string;
  toLabel: string;
  distanceKm: number;
  durationMin: number;
  startingPrice: number;
  recommendedFleet: FleetId;
}

export interface DriverProfile {
  name: string;
  plate: string;
  vehicle: string;
  rating: number;
  tripsCount: number;
  phone: string;
  avatarUrl: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  scheduledFor?: string;
  serviceId: ServiceId;
  fleetId: FleetId;
  pickup: MalangLocation;
  dropoff: MalangLocation;
  pickupFloor: FloorOption;
  dropoffFloor: FloorOption;
  distanceKm: number;
  durationMin: number;
  helpersCount: number;
  packingBundle: boolean;
  insurance: boolean;
  cargoItems: string[];
  cargoPhotoAttached: boolean;
  driverNotes: string;
  voucherCode?: string;
  discountAmount: number;
  paymentMethod: PaymentMethodId;
  baseFare: number;
  distanceFare: number;
  addonsFare: number;
  totalPrice: number;
  status: OrderStatus;
  driver: DriverProfile;
  rating?: number;
  tipAmount?: number;
  reviewTags?: string[];
  // RelokaChain (Blockchain / Web3 Trust Layer)
  escrowProtected?: boolean;
  escrowStatus?: EscrowStatus;
  escrowTxHash?: string;
  escrowContractAddress?: string;
  escrowNetwork?: BlockchainNetwork;
  escrowBlockNumber?: number;
  escrowLockedAt?: string;
  escrowReleasedAt?: string;
  manifestHash?: string;
  manifestTimestamp?: string;
  manifestChecklist?: ManifestChecklistItem[];
  rlkEarned?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'driver' | 'system';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  name: string;
  role: string;
  plate?: string;
  avatarUrl?: string;
  online: boolean;
  unread: number;
  messages: ChatMessage[];
}

export interface WalletTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'topup' | 'payment' | 'cashback';
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  locationId: string;
  detail: string;
  floor: FloorOption;
}

export interface CargoVolumeItem {
  id: string;
  name: string;
  dimensions: string;
  volumeM3: number;
  weightKg: number;
  minFleet: FleetId;
  cargoChipName?: string;
}

export interface VolumeRecommendation {
  fleetId: FleetId;
  totalVolumeM3: number;
  totalWeightKg: number;
  totalItems: number;
  capacityM3: number;
  capacityKg: number;
  fillPercent: number;
  reason: string;
  selectedChipNames: string[];
}

export interface AIDetectedObject {
  id: string;
  label: string;
  confidence: number;
  qtyLabel: string;
  volumeM3: number;
  weightKg: number;
  box: {
    left: number; // percentage 0-100
    top: number;
    width: number;
    height: number;
  };
  cargoChipName?: string;
}

export interface AIRoomPreset {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  recommendedFleet: FleetId;
  totalVolumeM3: number;
  totalWeightKg: number;
  aiSummary: string;
  quantities: Record<string, number>;
  cargoChips: string[];
  detections: AIDetectedObject[];
}

export interface AIRouteInsight {
  headline: string;
  trafficNote: string;
  weatherNote: string;
  recommendedFleet: FleetId;
  recommendedSchedule: string;
  riskLevel: 'Rendah' | 'Sedang' | 'Padat';
}

export interface Web3WalletState {
  connected: boolean;
  provider?: 'MetaMask' | 'WalletConnect';
  address?: string;
  network: BlockchainNetwork;
  rlkBalance: number;
}
