package id.reloka.app.model

enum class AppMode {
    USER,
    DRIVER
}

enum class UserTab(val label: String) {
    HOME("Beranda"),
    ORDERS("Pesanan"),
    CHAT("Chat"),
    PROFILE("Akun")
}

enum class DriverTab(val label: String) {
    JOBS("Orderan"),
    EARNINGS("Pendapatan"),
    CHAT("Chat"),
    PROFILE("Mitra")
}

enum class ServiceId(val title: String) {
    KOST("Pindahan Kost"),
    APARTEMEN("Pindahan Apartemen"),
    BARANG_BESAR("Angkut Barang Besar"),
    PACKING("Jasa Packing & Tenaga")
}

enum class FleetId(val displayName: String) {
    MOTOR_BOX("Motor Box / Kurir"),
    BLIND_VAN("Blind Van / City Car"),
    PICKUP_BAK("Pickup Bak / Box"),
    TRUK_ENGKEL("Truk Engkel (CDE)")
}

enum class FloorOption(val label: String) {
    LANTAI_1("Lantai 1 (Akses Mudah)"),
    LANTAI_2("Lantai 2 Tanpa Lift"),
    LANTAI_3_PLUS("Lantai 3+ Tanpa Lift"),
    APARTEMEN_LIFT("Apartemen (Ada Lift)")
}

enum class PaymentMethodId(val label: String, val subtitle: String) {
    RELOKAPAY("RelokaPay", "Instan & bebas biaya admin"),
    QRIS("QRIS", "Scan QR semua e-wallet & bank"),
    EWALLET("GoPay / OVO / DANA", "Hubungkan e-wallet favorit"),
    VA("Transfer Virtual Account", "BCA / BRI / BNI / Mandiri"),
    TUNAI("Tunai ke Driver", "Bayar saat barang tiba")
}

enum class OrderStatus(val label: String) {
    SEARCHING("Mencari Mitra Driver"),
    PICKUP("Menuju Lokasi Jemput"),
    LOADING("Proses Muat Barang"),
    TRANSIT("Dalam Perjalanan"),
    COMPLETED("Selesai"),
    SCHEDULED("Terjadwal")
}

enum class EscrowStatus {
    LOCKED,
    RELEASED
}

enum class BlockchainNetwork(val label: String, val chainId: Int) {
    POLYGON_POS("Polygon PoS", 80002),
    BASE_L2("Base L2", 84532)
}

data class UserProfile(
    val name: String,
    val email: String,
    val phone: String,
    val campusOrJob: String,
    val nimOrId: String,
    val ktmVerified: Boolean
)

data class DriverProfile(
    val name: String,
    val plate: String,
    val vehicle: String,
    val rating: Double,
    val tripsCount: Int,
    val phone: String
)

data class MalangLocation(
    val id: String,
    val name: String,
    val area: String,
    val address: String,
    val mapX: Float,
    val mapY: Float,
    val isPriorityUnmer: Boolean = false
)

data class FleetOption(
    val id: FleetId,
    val name: String,
    val shortName: String,
    val maxWeight: String,
    val dimensions: String,
    val description: String,
    val basePrice: Long,
    val perKmRate: Long,
    val etaMinutes: Int,
    val recommendedFor: String
)

data class ServiceOption(
    val id: ServiceId,
    val title: String,
    val subtitle: String,
    val vehicleLabel: String,
    val defaultFleet: FleetId,
    val defaultPacking: Boolean,
    val defaultHelpers: Int
)

data class VoucherItem(
    val code: String,
    val title: String,
    val description: String,
    val isPercent: Boolean,
    val amount: Long,
    val maxDiscount: Long? = null,
    val minOrder: Long = 0L
)

data class PromoBanner(
    val id: String,
    val kicker: String,
    val title: String,
    val subtitle: String,
    val voucherCode: String
)

data class PopularRoute(
    val id: String,
    val fromId: String,
    val toId: String,
    val fromLabel: String,
    val toLabel: String,
    val distanceKm: Double,
    val durationMin: Int,
    val startingPrice: Long,
    val recommendedFleet: FleetId
)

data class ManifestChecklistItem(
    val item: String,
    val condition: String = "Baik & Utuh",
    val verified: Boolean = true
)

data class OrderRecord(
    val id: String,
    val createdAt: String,
    val scheduledFor: String? = null,
    val serviceId: ServiceId,
    val fleetId: FleetId,
    val pickup: MalangLocation,
    val dropoff: MalangLocation,
    val pickupFloor: FloorOption,
    val dropoffFloor: FloorOption,
    val distanceKm: Double,
    val durationMin: Int,
    val helpersCount: Int,
    val packingBundle: Boolean,
    val insurance: Boolean,
    val cargoItems: List<String>,
    val cargoPhotoAttached: Boolean,
    val driverNotes: String,
    val voucherCode: String? = null,
    val discountAmount: Long = 0L,
    val paymentMethod: PaymentMethodId,
    val baseFare: Long,
    val distanceFare: Long,
    val addonsFare: Long,
    val totalPrice: Long,
    val status: OrderStatus,
    val driver: DriverProfile,
    val rating: Int? = null,
    val tipAmount: Long = 0L,
    val reviewTags: List<String> = emptyList(),
    // RelokaChain (Blockchain / Web3 Trust Layer)
    val escrowProtected: Boolean = true,
    val escrowStatus: EscrowStatus = EscrowStatus.LOCKED,
    val escrowTxHash: String = "",
    val escrowContractAddress: String = "0x71C9E4a8B2109F4dC32e89A2184c92F09A4F",
    val escrowNetwork: BlockchainNetwork = BlockchainNetwork.POLYGON_POS,
    val escrowBlockNumber: Long = 64819512L,
    val escrowLockedAt: String = "",
    val escrowReleasedAt: String? = null,
    val manifestHash: String? = null,
    val manifestTimestamp: String? = null,
    val manifestChecklist: List<ManifestChecklistItem> = emptyList(),
    val rlkEarned: Int = 25
)

enum class ChatSender {
    USER,
    DRIVER,
    SYSTEM
}

data class ChatMessage(
    val id: String,
    val sender: ChatSender,
    val text: String,
    val timestamp: String
)

data class ChatThread(
    val id: String,
    val name: String,
    val role: String,
    val plate: String? = null,
    val online: Boolean = true,
    val unread: Int = 0,
    val messages: List<ChatMessage>
)

enum class WalletTxType {
    TOPUP,
    PAYMENT,
    CASHBACK
}

data class WalletTransaction(
    val id: String,
    val title: String,
    val date: String,
    val amount: Long,
    val type: WalletTxType
)

data class NotificationItem(
    val id: String,
    val title: String,
    val body: String,
    val time: String,
    val unread: Boolean = true
)

data class SavedAddress(
    val id: String,
    val label: String,
    val locationId: String,
    val detail: String,
    val floor: FloorOption
)

data class CargoVolumeItem(
    val id: String,
    val name: String,
    val dimensions: String,
    val volumeM3: Double,
    val weightKg: Int,
    val minFleet: FleetId,
    val cargoChipName: String? = null
)

data class VolumeRecommendation(
    val fleetId: FleetId,
    val totalVolumeM3: Double,
    val totalWeightKg: Int,
    val totalItems: Int,
    val capacityM3: Double,
    val capacityKg: Int,
    val fillPercent: Int,
    val reason: String,
    val selectedChipNames: List<String>
)

data class AIDetectedObject(
    val id: String,
    val label: String,
    val confidence: Int,
    val qtyLabel: String,
    val volumeM3: Double,
    val weightKg: Int,
    val boxLeftPct: Float,
    val boxTopPct: Float,
    val boxWidthPct: Float,
    val boxHeightPct: Float
)

data class AIRoomPreset(
    val id: String,
    val title: String,
    val subtitle: String,
    val recommendedFleet: FleetId,
    val totalVolumeM3: Double,
    val totalWeightKg: Int,
    val aiSummary: String,
    val quantities: Map<String, Int>,
    val cargoChips: List<String>,
    val detections: List<AIDetectedObject>
)

data class AIRouteInsight(
    val headline: String,
    val trafficNote: String,
    val weatherNote: String,
    val recommendedFleet: FleetId,
    val recommendedSchedule: String,
    val riskLevel: String
)

data class Web3WalletState(
    val connected: Boolean = false,
    val provider: String? = null,
    val address: String? = null,
    val network: BlockchainNetwork = BlockchainNetwork.POLYGON_POS,
    val rlkBalance: Int = 145
)

data class AIChatMessage(
    val id: String,
    val isUser: Boolean,
    val text: String,
    val actionLabel: String? = null,
    val actionType: String = "none"
)

data class BookingPrefill(
    val serviceId: ServiceId = ServiceId.KOST,
    val fleetId: FleetId? = null,
    val pickupId: String? = null,
    val dropoffId: String? = null,
    val voucherCode: String? = null,
    val cargoChips: List<String>? = null
)

data class BookingConfirmPayload(
    val serviceId: ServiceId,
    val fleetId: FleetId,
    val pickup: MalangLocation,
    val dropoff: MalangLocation,
    val pickupFloor: FloorOption,
    val dropoffFloor: FloorOption,
    val distanceKm: Double,
    val durationMin: Int,
    val helpersCount: Int,
    val packingBundle: Boolean,
    val insurance: Boolean,
    val cargoItems: List<String>,
    val cargoPhotoAttached: Boolean,
    val driverNotes: String,
    val voucherCode: String?,
    val discountAmount: Long,
    val paymentMethod: PaymentMethodId,
    val baseFare: Long,
    val distanceFare: Long,
    val addonsFare: Long,
    val totalPrice: Long,
    val escrowProtected: Boolean,
    val escrowNetwork: BlockchainNetwork
)

data class RelokaUiState(
    val appMode: AppMode = AppMode.USER,
    val isDarkMode: Boolean = false,
    val activeUserTab: UserTab = UserTab.HOME,
    val activeDriverTab: DriverTab = DriverTab.JOBS,
    val currentLocationId: String = "unmer",
    val walletBalance: Long = 250_000L,
    val relokaPoints: Int = 1250,
    val userProfile: UserProfile,
    val driverProfile: DriverProfile,
    val driverOnline: Boolean = true,
    val driverBalance: Long = 845_000L,
    val orders: List<OrderRecord>,
    val chatThreads: List<ChatThread>,
    val activeChatThreadId: String? = null,
    val walletTransactions: List<WalletTransaction>,
    val notifications: List<NotificationItem>,
    val savedAddresses: List<SavedAddress>,
    val volumeQuantities: Map<String, Int> = emptyMap(),
    val web3Wallet: Web3WalletState = Web3WalletState(),
    val isBookingOpen: Boolean = false,
    val bookingPrefill: BookingPrefill = BookingPrefill(),
    val isVolumeCalcOpen: Boolean = false,
    val isAIScannerOpen: Boolean = false,
    val isAIChatOpen: Boolean = false,
    val aiChatMessages: List<AIChatMessage> = emptyList(),
    val trackingOrderId: String? = null,
    val toastMessage: String? = null,
    val serverUrl: String = "",
    val serverPaired: Boolean = false,
    val isSyncingServer: Boolean = false
)
