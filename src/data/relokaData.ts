import {
  AIRoomPreset,
  AIRouteInsight,
  CargoVolumeItem,
  ChatThread,
  DriverProfile,
  FleetId,
  FleetOption,
  FloorOption,
  MalangLocation,
  NotificationItem,
  OrderRecord,
  PopularRoute,
  PromoBanner,
  SavedAddress,
  ServiceOption,
  VolumeRecommendation,
  VoucherItem,
  WalletTransaction,
} from '../types/reloka';
import { CLIENT_ENV } from '../lib/env';

export const USER_AVATAR_URL = '/src/assets/images/reloka_user_avatar_1796146986234.jpg';
export const DRIVER_BUDI_AVATAR_URL = '/src/assets/images/reloka_driver_budi_1796146986005.jpg';
export const PROMO_STUDENT_IMG = '/src/assets/images/reloka_promo_student_1796146984856.jpg';
export const PROMO_PACKING_IMG = '/src/assets/images/reloka_promo_packing_1796146984992.jpg';
export const ROOM_KOST_SCAN_IMG = '/src/assets/images/reloka_room_kost_1796148645334.jpg';
export const ROOM_KONTRAKAN_SCAN_IMG = '/src/assets/images/reloka_room_kontrakan_1796148646127.jpg';
export const ESCROW_CONTRACT_ADDRESS = CLIENT_ENV.escrowContractAddress;

export const MALANG_LOCATIONS: MalangLocation[] = [
  {
    id: 'unmer',
    name: 'Kampus Unmer Malang (Bandulan / Dieng)',
    area: 'Sukun, Malang',
    address: 'Jl. Terusan Dieng No. 62, Pisang Candi, Kec. Sukun, Malang',
    x: 96,
    y: 132,
    lat: -7.9711,
    lng: 112.6079,
  },
  {
    id: 'sumbersari',
    name: 'Jl. Sumbersari (Area UB/UM)',
    area: 'Lowokwaru, Malang',
    address: 'Jl. Sumbersari Gg. III No. 18, Lowokwaru, Kota Malang',
    x: 132,
    y: 94,
    lat: -7.9574,
    lng: 112.6132,
  },
  {
    id: 'suhat',
    name: 'Jl. Soekarno-Hatta (Suhat)',
    area: 'Lowokwaru, Malang',
    address: 'Jl. Soekarno-Hatta Kav. 42, Mojolangu, Lowokwaru, Malang',
    x: 162,
    y: 52,
    lat: -7.9421,
    lng: 112.6204,
  },
  {
    id: 'dinoyo',
    name: 'Dinoyo / Unisma',
    area: 'Lowokwaru, Malang',
    address: 'Jl. MT. Haryono No. 193, Dinoyo, Kec. Lowokwaru, Malang',
    x: 92,
    y: 66,
    lat: -7.9378,
    lng: 112.6061,
  },
  {
    id: 'tlogomas',
    name: 'Tlogomas (Kampus UMM)',
    area: 'Lowokwaru, Malang',
    address: 'Jl. Raya Tlogomas No. 246, Tlogomas, Lowokwaru, Malang',
    x: 52,
    y: 44,
    lat: -7.9218,
    lng: 112.5965,
  },
  {
    id: 'sukun',
    name: 'Sukun (Jl. S. Supriadi)',
    area: 'Sukun, Malang',
    address: 'Jl. S. Supriadi No. 88, Kec. Sukun, Kota Malang',
    x: 120,
    y: 168,
    lat: -7.9912,
    lng: 112.6194,
  },
  {
    id: 'klojen',
    name: 'Klojen / Alun-Alun Malang',
    area: 'Klojen, Malang',
    address: 'Jl. Basuki Rahmat No. 15, Kauman, Kec. Klojen, Malang',
    x: 178,
    y: 128,
    lat: -7.9818,
    lng: 112.6308,
  },
  {
    id: 'sawojajar',
    name: 'Perumahan Sawojajar',
    area: 'Kedungkandang, Malang',
    address: 'Jl. Danau Toba Blok E3 No. 11, Sawojajar, Kedungkandang, Malang',
    x: 278,
    y: 124,
    lat: -7.9765,
    lng: 112.6624,
  },
  {
    id: 'blimbing',
    name: 'Blimbing (Begawan / A. Yani)',
    area: 'Blimbing, Malang',
    address: 'Jl. Ahmad Yani No. 74, Purwodadi, Kec. Blimbing, Malang',
    x: 236,
    y: 56,
    lat: -7.9395,
    lng: 112.6461,
  },
];

export const FLOOR_OPTIONS: FloorOption[] = [
  'Lantai 1 (Akses Mudah)',
  'Lantai 2 Tanpa Lift',
  'Lantai 3+ Tanpa Lift',
  'Apartemen (Ada Lift)',
];

export const CORE_SERVICES: ServiceOption[] = [
  {
    id: 'kost',
    title: 'Pindahan Kost',
    subtitle: 'Kardus, koper & meja lipat',
    vehicleLabel: 'Motor / Blind Van',
    defaultFleet: 'blind_van',
    defaultPacking: false,
    defaultHelpers: 0,
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
  },
  {
    id: 'apartemen',
    title: 'Pindahan Apartemen',
    subtitle: 'Kontrakan & unit full isi',
    vehicleLabel: 'Pickup Bak / Van',
    defaultFleet: 'pickup_bak',
    defaultPacking: false,
    defaultHelpers: 1,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
  },
  {
    id: 'barang_besar',
    title: 'Angkut Barang Besar',
    subtitle: 'Lemari, kulkas & kasur',
    vehicleLabel: 'Engkel Box / CDE',
    defaultFleet: 'truk_engkel',
    defaultPacking: false,
    defaultHelpers: 1,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-600',
  },
  {
    id: 'packing',
    title: 'Jasa Packing & Tenaga',
    subtitle: 'Kardus, bubble wrap & helper',
    vehicleLabel: 'Paket Lengkap',
    defaultFleet: 'pickup_bak',
    defaultPacking: true,
    defaultHelpers: 2,
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-600',
  },
];

export const FLEET_OPTIONS: FleetOption[] = [
  {
    id: 'motor_box',
    name: 'Motor Box / Kurir',
    shortName: 'Motor Box',
    maxWeight: 'Maks. 50 kg',
    dimensions: '60 × 50 × 50 cm',
    description: 'Ideal untuk 2–3 kardus pakaian, rice cooker, & koper kabin',
    basePrice: 18000,
    perKmRate: 2500,
    etaMinutes: 5,
    recommendedFor: 'Kirim barang ringkas & cepat',
  },
  {
    id: 'blind_van',
    name: 'Blind Van / City Car',
    shortName: 'Blind Van',
    maxWeight: 'Maks. 500 kg',
    dimensions: '210 × 135 × 120 cm',
    description: 'Muat koper besar, kasur lipat, meja belajar & 6+ kardus aman dari hujan',
    basePrice: 65000,
    perKmRate: 4500,
    etaMinutes: 8,
    recommendedFor: 'Favorit pindahan kost mahasiswa',
  },
  {
    id: 'pickup_bak',
    name: 'Pickup Bak / Box',
    shortName: 'Pickup Bak',
    maxWeight: 'Maks. 1.000 kg',
    dimensions: '240 × 160 × 140 cm',
    description: 'Muat lemari 2 pintu, kulkas, mesin cuci & kasur springbed ukuran Queen',
    basePrice: 115000,
    perKmRate: 6500,
    etaMinutes: 10,
    recommendedFor: 'Kontrakan & apartemen 1–2 kamar',
  },
  {
    id: 'truk_engkel',
    name: 'Truk Engkel (CDE)',
    shortName: 'Truk Engkel',
    maxWeight: 'Maks. 2.000 kg',
    dimensions: '320 × 175 × 175 cm',
    description: 'Pindahan 1 rumah penuh, sofa set, lemari besar & banyak perabot',
    basePrice: 240000,
    perKmRate: 9500,
    etaMinutes: 15,
    recommendedFor: 'Pindahan keluarga & kantor kecil',
  },
];

export const CARGO_CHIPS = [
  'Kasur',
  'Lemari',
  'Kulkas',
  'Kardus Pakaian',
  'Meja Kerja',
  'Rak Buku',
  'Dispenser & Galon',
  'Monitor / PC',
];

export const VOUCHERS: VoucherItem[] = [
  {
    code: 'UNMERHEMAT',
    title: 'Prioritas Mahasiswa UNMER Malang',
    description: 'Potongan spesial Rp 20.000 & jemput kilat untuk mahasiswa Unmer (Dieng/Bandulan)',
    discountType: 'flat',
    amount: 20000,
    minOrder: 35000,
  },
  {
    code: 'MABAMALANG',
    title: 'Diskon Mahasiswa Malang',
    description: 'Potongan langsung Rp 15.000 untuk mahasiswa Unmer, UB, UM & UMM',
    discountType: 'flat',
    amount: 15000,
    minOrder: 40000,
  },
  {
    code: 'AKHIRBULAN',
    title: 'Pindahan Akhir Bulan Hemat',
    description: 'Diskon 20% maks. Rp 25.000 untuk semua armada pickup & van',
    discountType: 'percent',
    amount: 20,
    maxDiscount: 25000,
    minOrder: 60000,
  },
  {
    code: 'SUHATHEMAT',
    title: 'Promo Rute Lowokwaru - Suhat',
    description: 'Potongan Rp 10.000 tanpa minimum transaksi',
    discountType: 'flat',
    amount: 10000,
    minOrder: 18000,
  },
];

export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: 'promo-mhs',
    kicker: 'PRIORITAS MAHASISWA UNMER',
    title: 'Diskon 35% & Jemput Kilat Area Unmer Bandulan!',
    subtitle: 'Khusus KTM Universitas Merdeka Malang di Terusan Dieng & Sukun. Pakai kode UNMERHEMAT.',
    voucherCode: 'UNMERHEMAT',
    imageUrl: PROMO_STUDENT_IMG,
    gradientClass: 'from-blue-950/90 via-blue-900/65 to-blue-800/20',
  },
  {
    id: 'promo-packing',
    kicker: 'PAKET LENGKAP',
    title: 'Paket Pindahan Akhir Bulan Hemat',
    subtitle: 'Sudah termasuk kardus & bubble wrap. Pakai kode AKHIRBULAN.',
    voucherCode: 'AKHIRBULAN',
    imageUrl: PROMO_PACKING_IMG,
    gradientClass: 'from-slate-950/90 via-slate-900/60 to-amber-900/25',
  },
];

export const POPULAR_ROUTES: PopularRoute[] = [
  {
    id: 'route-unmer-klojen',
    fromId: 'unmer',
    toId: 'klojen',
    fromLabel: 'Bandulan (Unmer)',
    toLabel: 'Klojen',
    distanceKm: 3.9,
    durationMin: 13,
    startingPrice: 65000,
    recommendedFleet: 'blind_van',
  },
  {
    id: 'route-unmer-suhat',
    fromId: 'unmer',
    toId: 'suhat',
    fromLabel: 'Terusan Dieng (Unmer)',
    toLabel: 'Soekarno-Hatta (Suhat)',
    distanceKm: 4.9,
    durationMin: 16,
    startingPrice: 65000,
    recommendedFleet: 'blind_van',
  },
  {
    id: 'route-sukun-dinoyo',
    fromId: 'sukun',
    toId: 'dinoyo',
    fromLabel: 'Sukun',
    toLabel: 'Dinoyo',
    distanceKm: 5.4,
    durationMin: 18,
    startingPrice: 65000,
    recommendedFleet: 'blind_van',
  },
  {
    id: 'route-sawojajar-suhat',
    fromId: 'sawojajar',
    toId: 'suhat',
    fromLabel: 'Sawojajar',
    toLabel: 'Soekarno-Hatta (Suhat)',
    distanceKm: 7.2,
    durationMin: 24,
    startingPrice: 115000,
    recommendedFleet: 'pickup_bak',
  },
];

export const PRIMARY_DRIVER: DriverProfile = {
  name: 'Budi Santoso',
  plate: 'N 8492 AB',
  vehicle: 'Daihatsu Gran Max Pickup',
  rating: 4.9,
  tripsCount: 412,
  phone: '0812-3345-8890',
  avatarUrl: DRIVER_BUDI_AVATAR_URL,
};

export const SECONDARY_DRIVER: DriverProfile = {
  name: 'Hendrik Wijaya',
  plate: 'N 1924 CD',
  vehicle: 'Suzuki Carry Blind Van',
  rating: 4.8,
  tripsCount: 289,
  phone: '0813-5521-4410',
  avatarUrl: DRIVER_BUDI_AVATAR_URL,
};

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'RLK-26118',
    createdAt: '28 Nov 2026 · 14:20',
    serviceId: 'kost',
    fleetId: 'blind_van',
    pickup: MALANG_LOCATIONS[0], // Kampus Unmer Malang (Bandulan)
    dropoff: MALANG_LOCATIONS[6], // Klojen
    pickupFloor: 'Lantai 2 Tanpa Lift',
    dropoffFloor: 'Lantai 1 (Akses Mudah)',
    distanceKm: 3.9,
    durationMin: 13,
    helpersCount: 1,
    packingBundle: true,
    insurance: true,
    cargoItems: ['Kasur', 'Kardus Pakaian', 'Meja Kerja'],
    cargoPhotoAttached: true,
    driverNotes: 'Masuk gang depan Kampus Unmer Jl. Terusan Dieng ya Mas.',
    voucherCode: 'UNMERHEMAT',
    discountAmount: 20000,
    paymentMethod: 'relokapay',
    baseFare: 65000,
    distanceFare: 8600,
    addonsFare: 65000,
    totalPrice: 118600,
    status: 'completed',
    driver: SECONDARY_DRIVER,
    rating: 5,
    tipAmount: 10000,
    reviewTags: ['Ramah & Cekatan', 'Barang Aman'],
    escrowProtected: true,
    escrowStatus: 'RELEASED',
    escrowTxHash: '0x8f4c91b7d302a81e54c9e0b211a738c6d1a492eA',
    escrowContractAddress: ESCROW_CONTRACT_ADDRESS,
    escrowNetwork: 'Polygon PoS',
    escrowBlockNumber: 64819204,
    escrowLockedAt: '28 Nov 2026 · 14:21 WIB',
    escrowReleasedAt: '28 Nov 2026 · 15:08 WIB',
    manifestHash: '0x4d9a72f1c83091be60a224d8e1c71B',
    manifestTimestamp: '28 Nov 2026 · 14:32 WIB',
    manifestChecklist: [
      { item: 'Kasur', condition: 'Baik & Utuh', verified: true },
      { item: 'Kardus Pakaian', condition: 'Baik & Utuh', verified: true },
      { item: 'Meja Kerja', condition: 'Baik & Utuh', verified: true },
    ],
    rlkEarned: 25,
  },
  {
    id: 'RLK-26140',
    createdAt: '01 Des 2026 · 08:15',
    scheduledFor: '05 Des 2026 · 09:00 WIB',
    serviceId: 'apartemen',
    fleetId: 'pickup_bak',
    pickup: MALANG_LOCATIONS[7], // Sawojajar
    dropoff: MALANG_LOCATIONS[1], // Suhat
    pickupFloor: 'Lantai 1 (Akses Mudah)',
    dropoffFloor: 'Apartemen (Ada Lift)',
    distanceKm: 7.2,
    durationMin: 24,
    helpersCount: 1,
    packingBundle: false,
    insurance: true,
    cargoItems: ['Lemari', 'Kulkas', 'Kasur'],
    cargoPhotoAttached: false,
    driverNotes: 'Konfirmasi satpam Blok E3 sebelum masuk.',
    voucherCode: 'AKHIRBULAN',
    discountAmount: 25000,
    paymentMethod: 'qris',
    baseFare: 115000,
    distanceFare: 33800,
    addonsFare: 40000,
    totalPrice: 163800,
    status: 'scheduled',
    driver: PRIMARY_DRIVER,
    escrowProtected: true,
    escrowStatus: 'LOCKED',
    escrowTxHash: '0x3a9e50c2b7148f19d2e6c0198b447f20e19c77B2',
    escrowContractAddress: ESCROW_CONTRACT_ADDRESS,
    escrowNetwork: 'Base L2',
    escrowBlockNumber: 23901488,
    escrowLockedAt: '01 Des 2026 · 08:16 WIB',
    rlkEarned: 35,
  },
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thread-budi',
    name: 'Budi Santoso',
    role: 'Mitra Driver Pickup · N 8492 AB',
    plate: 'N 8492 AB',
    avatarUrl: DRIVER_BUDI_AVATAR_URL,
    online: true,
    unread: 1,
    messages: [
      {
        id: 'm1',
        sender: 'system',
        text: 'Terhubung dengan Mitra Driver Reloka Malang.',
        timestamp: '09:30',
      },
      {
        id: 'm2',
        sender: 'driver',
        text: 'Halo Mas Raka, saya Budi mitra Reloka. Kapan pun siap pindahan di area Malang, tinggal kabari titik jemputnya ya!',
        timestamp: '09:32',
      },
    ],
  },
  {
    id: 'thread-cs',
    name: 'Reloka Care Malang',
    role: 'Bantuan Pelanggan · Respon Cepat',
    online: true,
    unread: 0,
    messages: [
      {
        id: 'cs1',
        sender: 'driver',
        text: 'Selamat pagi Sobat Reloka! Prioritas Verifikasi KTM Unmer Malang kamu sudah aktif. Jangan lupa pakai kode UNMERHEMAT untuk diskon Rp 20.000 & jemput kilat area Bandulan–Dieng.',
        timestamp: 'Kemarin',
      },
    ],
  },
];

export const INITIAL_WALLET_HISTORY: WalletTransaction[] = [
  {
    id: 'tx-1',
    title: 'Isi Saldo via QRIS',
    date: '29 Nov 2026 · 19:05',
    amount: 300000,
    type: 'topup',
  },
  {
    id: 'tx-2',
    title: 'Cashback Prioritas KTM Unmer Malang',
    date: '28 Nov 2026 · 15:10',
    amount: 20000,
    type: 'cashback',
  },
  {
    id: 'tx-3',
    title: 'Pembayaran Order #RLK-26118',
    date: '28 Nov 2026 · 14:20',
    amount: -118600,
    type: 'payment',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Prioritas KTM UNMER Aktif!',
    body: 'Nikmati diskon Rp 20.000 & jemput kilat area Terusan Dieng–Bandulan pakai kode UNMERHEMAT.',
    time: '15 mnt lalu',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Verifikasi Mahasiswa Unmer Malang Berhasil',
    body: 'Akun prioritas Universitas Merdeka Malang aktif! Kode UNMERHEMAT & MABAMALANG siap dipakai.',
    time: '2 jam lalu',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Jadwal Pindahan #RLK-26140',
    body: 'Pindahan Sawojajar → Suhat terjadwal 05 Des 2026 pukul 09:00.',
    time: 'Kemarin',
    unread: false,
  },
];

export const INITIAL_SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Kost Terusan Dieng (Unmer)',
    locationId: 'unmer',
    detail: 'Kost Putra Merdeka, Kamar 2B (Jl. Terusan Dieng Gg. II)',
    floor: 'Lantai 2 Tanpa Lift',
  },
  {
    id: 'addr-2',
    label: 'Kost Sumbersari',
    locationId: 'sumbersari',
    detail: 'Kost Melati, Kamar 4A (Gang III)',
    floor: 'Lantai 2 Tanpa Lift',
  },
  {
    id: 'addr-3',
    label: 'Rumah Keluarga Sawojajar',
    locationId: 'sawojajar',
    detail: 'Jl. Danau Toba Blok E3 No. 11',
    floor: 'Lantai 1 (Akses Mudah)',
  },
];

export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  return `${amount < 0 ? '-' : ''}Rp ${abs.toLocaleString('id-ID')}`;
}

export function calculateRouteMetrics(
  pickup: MalangLocation,
  dropoff: MalangLocation
): { distanceKm: number; durationMin: number } {
  if (pickup.id === dropoff.id) {
    return { distanceKm: 1.2, durationMin: 6 };
  }
  const R = 6371;
  const dLat = ((dropoff.lat - pickup.lat) * Math.PI) / 180;
  const dLng = ((dropoff.lng - pickup.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((pickup.lat * Math.PI) / 180) *
      Math.cos((dropoff.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Road factor 1.32 for Malang streets
  const roadKm = Math.max(1.5, Number((R * c * 1.32).toFixed(1)));
  const durationMin = Math.max(8, Math.round(roadKm * 3.1 + 2));
  return { distanceKm: roadKm, durationMin };
}

export function computeOrderPricing(params: {
  fleet: FleetOption;
  distanceKm: number;
  helpersCount: number;
  packingBundle: boolean;
  insurance: boolean;
  voucherCode?: string;
}) {
  const { fleet, distanceKm, helpersCount, packingBundle, insurance, voucherCode } = params;
  const baseFare = fleet.basePrice;
  // First 2 km included in base fare
  const chargeableKm = Math.max(0, Number((distanceKm - 2).toFixed(1)));
  const distanceFare = Math.round((chargeableKm * fleet.perKmRate) / 100) * 100;
  const addonsFare =
    helpersCount * 35000 + (packingBundle ? 25000 : 0) + (insurance ? 5000 : 0);

  const subtotal = baseFare + distanceFare + addonsFare;

  let discountAmount = 0;
  const normalizedCode = voucherCode?.trim().toUpperCase();
  const matchedVoucher = VOUCHERS.find((v) => v.code === normalizedCode);

  if (matchedVoucher && subtotal >= matchedVoucher.minOrder) {
    if (matchedVoucher.discountType === 'flat') {
      discountAmount = matchedVoucher.amount;
    } else {
      const pct = Math.round((subtotal * matchedVoucher.amount) / 100);
      discountAmount = matchedVoucher.maxDiscount
        ? Math.min(pct, matchedVoucher.maxDiscount)
        : pct;
    }
  }

  const totalPrice = Math.max(0, subtotal - discountAmount);

  return {
    baseFare,
    distanceFare,
    addonsFare,
    subtotal,
    discountAmount,
    totalPrice,
    matchedVoucher,
  };
}

export const FLEET_CAPACITY: Record<FleetId, { volumeM3: number; weightKg: number }> = {
  motor_box: { volumeM3: 0.25, weightKg: 50 },
  blind_van: { volumeM3: 3.4, weightKg: 500 },
  pickup_bak: { volumeM3: 5.4, weightKg: 1000 },
  truk_engkel: { volumeM3: 9.8, weightKg: 2000 },
};

export const CARGO_VOLUME_ITEMS: CargoVolumeItem[] = [
  {
    id: 'kardus_sedang',
    name: 'Kardus Pakaian / Buku',
    dimensions: '50 × 40 × 40 cm',
    volumeM3: 0.08,
    weightKg: 10,
    minFleet: 'motor_box',
    cargoChipName: 'Kardus Pakaian',
  },
  {
    id: 'koper_besar',
    name: 'Koper Besar (28 inci)',
    dimensions: '75 × 50 × 32 cm',
    volumeM3: 0.12,
    weightKg: 18,
    minFleet: 'blind_van',
  },
  {
    id: 'kasur_lipat',
    name: 'Kasur Lipat / Busa Single',
    dimensions: '180 × 90 × 15 cm',
    volumeM3: 0.25,
    weightKg: 12,
    minFleet: 'blind_van',
    cargoChipName: 'Kasur',
  },
  {
    id: 'meja_belajar',
    name: 'Meja Belajar / Kerja',
    dimensions: '120 × 60 × 75 cm',
    volumeM3: 0.45,
    weightKg: 22,
    minFleet: 'blind_van',
    cargoChipName: 'Meja Kerja',
  },
  {
    id: 'rak_buku',
    name: 'Rak Buku / Dispenser & Galon',
    dimensions: '80 × 40 × 110 cm',
    volumeM3: 0.35,
    weightKg: 16,
    minFleet: 'blind_van',
    cargoChipName: 'Rak Buku',
  },
  {
    id: 'springbed',
    name: 'Kasur Springbed Queen',
    dimensions: '200 × 160 × 28 cm',
    volumeM3: 0.9,
    weightKg: 42,
    minFleet: 'pickup_bak',
    cargoChipName: 'Kasur',
  },
  {
    id: 'kulkas',
    name: 'Kulkas 1–2 Pintu',
    dimensions: '60 × 60 × 145 cm',
    volumeM3: 0.52,
    weightKg: 45,
    minFleet: 'pickup_bak',
    cargoChipName: 'Kulkas',
  },
  {
    id: 'lemari',
    name: 'Lemari Pakaian 2 Pintu',
    dimensions: '100 × 55 × 185 cm',
    volumeM3: 1.02,
    weightKg: 60,
    minFleet: 'pickup_bak',
    cargoChipName: 'Lemari',
  },
  {
    id: 'mesin_cuci',
    name: 'Mesin Cuci / Sofa 2 Dudukan',
    dimensions: '130 × 75 × 80 cm',
    volumeM3: 0.78,
    weightKg: 40,
    minFleet: 'pickup_bak',
  },
];

const FLEET_ORDER: FleetId[] = ['motor_box', 'blind_van', 'pickup_bak', 'truk_engkel'];

export function recommendFleetByCargo(
  quantities: Record<string, number>
): VolumeRecommendation {
  let totalVolumeM3 = 0;
  let totalWeightKg = 0;
  let totalItems = 0;
  let minRequiredIndex = 0;
  const bulkyNames: string[] = [];
  const chipSet = new Set<string>();

  for (const item of CARGO_VOLUME_ITEMS) {
    const qty = quantities[item.id] || 0;
    if (qty <= 0) continue;
    totalItems += qty;
    totalVolumeM3 += item.volumeM3 * qty;
    totalWeightKg += item.weightKg * qty;

    const itemFleetIdx = FLEET_ORDER.indexOf(item.minFleet);
    if (itemFleetIdx > minRequiredIndex) {
      minRequiredIndex = itemFleetIdx;
    }
    if (item.minFleet === 'pickup_bak') {
      bulkyNames.push(item.name);
    }
    if (item.cargoChipName) {
      chipSet.add(item.cargoChipName);
    }
  }

  totalVolumeM3 = Number(totalVolumeM3.toFixed(2));
  totalWeightKg = Math.round(totalWeightKg);

  if (totalItems === 0) {
    return {
      fleetId: 'blind_van',
      totalVolumeM3: 0,
      totalWeightKg: 0,
      totalItems: 0,
      capacityM3: FLEET_CAPACITY.blind_van.volumeM3,
      capacityKg: FLEET_CAPACITY.blind_van.weightKg,
      fillPercent: 0,
      reason: 'Tambahkan daftar barang kamu di bawah untuk mendapatkan rekomendasi armada otomatis.',
      selectedChipNames: [],
    };
  }

  let recommendedIndex = minRequiredIndex;
  for (let i = minRequiredIndex; i < FLEET_ORDER.length; i++) {
    const fid = FLEET_ORDER[i];
    const cap = FLEET_CAPACITY[fid];
    if (totalVolumeM3 <= cap.volumeM3 && totalWeightKg <= cap.weightKg) {
      recommendedIndex = i;
      break;
    }
    if (i === FLEET_ORDER.length - 1) {
      recommendedIndex = i;
    }
  }

  const fleetId = FLEET_ORDER[recommendedIndex];
  const cap = FLEET_CAPACITY[fleetId];
  const fillPercent = Math.min(
    100,
    Math.round(Math.max(totalVolumeM3 / cap.volumeM3, totalWeightKg / cap.weightKg) * 100)
  );

  let reason = '';
  if (fleetId === 'motor_box') {
    reason = `Muatan ringkas (${totalVolumeM3} m³ · ${totalWeightKg} kg) cukup pakai Motor Box agar lebih hemat dan cepat menembus macet Malang.`;
  } else if (fleetId === 'blind_van') {
    reason = `Total ${totalVolumeM3} m³ (${totalWeightKg} kg) muat pas di Blind Van — tertutup rapat sehingga barang kost aman dari hujan dan debu.`;
  } else if (fleetId === 'pickup_bak') {
    reason =
      bulkyNames.length > 0
        ? `Karena ada barang berdimensi tinggi (${bulkyNames.slice(0, 2).join(' & ')}), bak terbuka Pickup Bak dibutuhkan agar muat tanpa dipaksa miring.`
        : `Total muatan ${totalVolumeM3} m³ (${totalWeightKg} kg) melebihi kapasitas Blind Van, paling pas menggunakan Pickup Bak.`;
  } else {
    reason = `Muatan besar (${totalVolumeM3} m³ · ${totalWeightKg} kg) membutuhkan Truk Engkel (CDE) agar seluruh perabot terangkut dalam sekali jalan.`;
  }

  return {
    fleetId,
    totalVolumeM3,
    totalWeightKg,
    totalItems,
    capacityM3: cap.volumeM3,
    capacityKg: cap.weightKg,
    fillPercent,
    reason,
    selectedChipNames: Array.from(chipSet),
  };
}

export const AI_ROOM_PRESETS: AIRoomPreset[] = [
  {
    id: 'kost-3x3',
    title: 'Kamar Kost 3×3m + Kasur & Meja',
    subtitle: 'Area Sumbersari / Suhat · Pindahan mahasiswa',
    imageUrl: ROOM_KOST_SCAN_IMG,
    recommendedFleet: 'blind_van',
    totalVolumeM3: 1.06,
    totalWeightKg: 82,
    aiSummary:
      'RelokaAI mendeteksi 4 kelompok barang kost tanpa perabot tinggi. Blind Van muat dengan ruang aman dan terlindung dari hujan Malang.',
    quantities: {
      kasur_lipat: 1,
      meja_belajar: 1,
      kardus_sedang: 3,
      koper_besar: 1,
    },
    cargoChips: ['Kasur', 'Meja Kerja', 'Kardus Pakaian'],
    detections: [
      {
        id: 'det-kasur',
        label: 'Kasur Single',
        confidence: 98,
        qtyLabel: '1x',
        volumeM3: 0.25,
        weightKg: 12,
        box: { left: 32, top: 47, width: 27, height: 37 },
        cargoChipName: 'Kasur',
      },
      {
        id: 'det-meja',
        label: 'Meja Belajar',
        confidence: 95,
        qtyLabel: '1x',
        volumeM3: 0.45,
        weightKg: 22,
        box: { left: 3, top: 52, width: 41, height: 43 },
        cargoChipName: 'Meja Kerja',
      },
      {
        id: 'det-kardus',
        label: '3x Kardus',
        confidence: 92,
        qtyLabel: '3x',
        volumeM3: 0.24,
        weightKg: 30,
        box: { left: 63, top: 43, width: 15, height: 35 },
        cargoChipName: 'Kardus Pakaian',
      },
      {
        id: 'det-koper',
        label: 'Koper Kabin',
        confidence: 94,
        qtyLabel: '1x',
        volumeM3: 0.12,
        weightKg: 18,
        box: { left: 83, top: 58, width: 15, height: 28 },
      },
    ],
  },
  {
    id: 'kontrakan-2kmr',
    title: 'Kontrakan 2 Kamar + Kulkas & Mesin Cuci',
    subtitle: 'Area Dinoyo / Sawojajar · Perabot besar',
    imageUrl: ROOM_KONTRAKAN_SCAN_IMG,
    recommendedFleet: 'pickup_bak',
    totalVolumeM3: 3.62,
    totalWeightKg: 237,
    aiSummary:
      'Terdeteksi perabot tinggi (>140 cm) seperti Kulkas 2 Pintu dan Lemari. Wajib Pickup Bak agar posisi berdiri aman dan tidak merusak kompresor.',
    quantities: {
      kulkas: 1,
      lemari: 1,
      mesin_cuci: 1,
      springbed: 1,
      kardus_sedang: 5,
    },
    cargoChips: ['Kulkas', 'Lemari', 'Kasur', 'Kardus Pakaian'],
    detections: [
      {
        id: 'det-kulkas',
        label: 'Kulkas 2 Pintu',
        confidence: 97,
        qtyLabel: '1x',
        volumeM3: 0.52,
        weightKg: 45,
        box: { left: 23, top: 43, width: 13, height: 38 },
        cargoChipName: 'Kulkas',
      },
      {
        id: 'det-lemari',
        label: 'Lemari 2 Pintu',
        confidence: 96,
        qtyLabel: '1x',
        volumeM3: 1.02,
        weightKg: 60,
        box: { left: 35, top: 30, width: 19, height: 51 },
        cargoChipName: 'Lemari',
      },
      {
        id: 'det-mesin',
        label: 'Mesin Cuci',
        confidence: 93,
        qtyLabel: '1x',
        volumeM3: 0.78,
        weightKg: 40,
        box: { left: 53, top: 53, width: 13, height: 28 },
      },
      {
        id: 'det-box5',
        label: '5x Kardus',
        confidence: 91,
        qtyLabel: '5x',
        volumeM3: 0.4,
        weightKg: 50,
        box: { left: 65, top: 33, width: 13, height: 50 },
        cargoChipName: 'Kardus Pakaian',
      },
      {
        id: 'det-springbed',
        label: 'Springbed Queen',
        confidence: 95,
        qtyLabel: '1x',
        volumeM3: 0.9,
        weightKg: 42,
        box: { left: 77, top: 43, width: 20, height: 52 },
        cargoChipName: 'Kasur',
      },
    ],
  },
  {
    id: 'studio-begawan',
    title: 'Studio Apartemen + Meja Kerja & Rak',
    subtitle: 'Area Tlogomas / Suhat · Setup WFH & barang elektronik',
    imageUrl: ROOM_KOST_SCAN_IMG,
    recommendedFleet: 'blind_van',
    totalVolumeM3: 1.48,
    totalWeightKg: 98,
    aiSummary:
      'Banyak perangkat elektronik & monitor kerja. RelokaAI menyarankan Blind Van tertutup plus Asuransi Barang.',
    quantities: {
      meja_belajar: 1,
      rak_buku: 1,
      kasur_lipat: 1,
      kardus_sedang: 4,
    },
    cargoChips: ['Meja Kerja', 'Monitor / PC', 'Rak Buku', 'Kardus Pakaian', 'Kasur'],
    detections: [
      {
        id: 'det-setup',
        label: 'Meja + Laptop/Monitor',
        confidence: 96,
        qtyLabel: '1 set',
        volumeM3: 0.45,
        weightKg: 22,
        box: { left: 3, top: 52, width: 41, height: 43 },
        cargoChipName: 'Monitor / PC',
      },
      {
        id: 'det-rak',
        label: 'Rak Buku Meja',
        confidence: 93,
        qtyLabel: '1x',
        volumeM3: 0.35,
        weightKg: 16,
        box: { left: 10, top: 44, width: 20, height: 22 },
        cargoChipName: 'Rak Buku',
      },
      {
        id: 'det-bed',
        label: 'Kasur Studio',
        confidence: 97,
        qtyLabel: '1x',
        volumeM3: 0.25,
        weightKg: 12,
        box: { left: 32, top: 47, width: 27, height: 37 },
        cargoChipName: 'Kasur',
      },
      {
        id: 'det-kardus4',
        label: '4x Kardus & Koper',
        confidence: 91,
        qtyLabel: '4x',
        volumeM3: 0.43,
        weightKg: 48,
        box: { left: 63, top: 43, width: 34, height: 42 },
        cargoChipName: 'Kardus Pakaian',
      },
    ],
  },
];

export function getAIRouteInsight(
  pickup: MalangLocation,
  dropoff: MalangLocation
): AIRouteInsight {
  const pair = `${pickup.id}-${dropoff.id}`;
  if (pair.includes('suhat') || pair.includes('sumbersari') || pair.includes('dinoyo')) {
    return {
      headline:
        'Prediksi AI: Rute Jl. Soekarno-Hatta padat pukul 16.00 & potensi hujan sore di Lowokwaru. Disarankan armada tertutup (Blind Van) & jadwal pukul 10.00 WIB.',
      trafficNote: 'Kepadatan Jl. Soekarno-Hatta & MT Haryono mulai 15.30–18.30 WIB',
      weatherNote: 'Potensi hujan ringan–sedang sore hari (68%) di Lowokwaru',
      recommendedFleet: 'blind_van',
      recommendedSchedule: 'Besok · 09:00 WIB',
      riskLevel: 'Padat',
    };
  }
  if (pair.includes('sawojajar') || pair.includes('blimbing')) {
    return {
      headline:
        'Prediksi AI: Koridor Sawojajar – Jl. A. Yani lancar di pagi hari. Hindari pukul 17.00 di perlintasan Blimbing & pilih jadwal pagi 09.00 WIB.',
      trafficNote: 'Lancar di pagi hari, padat di simpang Sulfat & Blimbing pukul 16.45',
      weatherNote: 'Cerah berawan hingga siang, potensi gerimis pukul 16.00 WIB',
      recommendedFleet: 'pickup_bak',
      recommendedSchedule: 'Besok · 09:00 WIB',
      riskLevel: 'Sedang',
    };
  }
  return {
    headline:
      'Prediksi AI: Rute area Sukun – Klojen relatif lancar (±14 mnt). Tetap waspada gerimis sore hari di Malang Raya; armada Blind Van lebih aman untuk kardus.',
    trafficNote: 'Arus lalu lintas normal di Jl. S. Supriadi & Terusan Dieng',
    weatherNote: 'Berawan sejuk 24°C · potensi hujan lokal sore hari (55%)',
    recommendedFleet: 'blind_van',
    recommendedSchedule: 'Besok · 09:00 WIB',
    riskLevel: 'Rendah',
  };
}

export function generateTxHash(seed: string): string {
  const chars = '0123456789abcdef';
  let hash = '0x';
  let acc = 17;
  for (let i = 0; i < seed.length; i++) {
    acc = (acc * 31 + seed.charCodeAt(i)) % 100000;
  }
  for (let i = 0; i < 40; i++) {
    acc = (acc * 73 + i * 19 + 7) % 16;
    hash += chars[acc];
  }
  return hash;
}

export function generateManifestHash(seed: string): string {
  const chars = '0123456789abcdef';
  let hash = '0x4d';
  let acc = 53;
  for (let i = 0; i < seed.length; i++) {
    acc = (acc * 37 + seed.charCodeAt(i)) % 100000;
  }
  for (let i = 0; i < 30; i++) {
    acc = (acc * 61 + i * 23 + 11) % 16;
    hash += chars[acc];
  }
  return hash;
}

export function truncateHash(hash?: string): string {
  if (!hash) return '0x8f4c...92eA';
  if (hash.length <= 12) return hash;
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}
