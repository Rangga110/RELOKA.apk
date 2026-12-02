package id.reloka.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import id.reloka.app.BuildConfig
import id.reloka.app.data.RelokaRepository
import id.reloka.app.model.*
import id.reloka.app.network.RelokaApiClient
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class RelokaViewModel : ViewModel() {

    private var sessionToken: String? = null

    private val _uiState = MutableStateFlow(
        RelokaUiState(
            userProfile = RelokaRepository.initialUserProfile,
            driverProfile = RelokaRepository.defaultDriver,
            orders = RelokaRepository.createInitialOrders(),
            chatThreads = RelokaRepository.createInitialChats(),
            walletTransactions = RelokaRepository.createInitialWalletTxs(),
            notifications = RelokaRepository.createInitialNotifications(),
            savedAddresses = RelokaRepository.createInitialAddresses(),
            aiChatMessages = listOf(
                AIChatMessage(
                    id = "ai-welcome",
                    isUser = false,
                    text = "Halo Sobat UNMER & Malang! Saya RelokaAI. Mau tanya estimasi biaya pindahan, cek armada kost via scan AI, atau tips packing anti hujan?"
                )
            ),
            serverUrl = BuildConfig.API_BASE_URL
        )
    )
    val uiState: StateFlow<RelokaUiState> = _uiState.asStateFlow()

    fun connectAndSyncWithServer(serverUrlInput: String, pairingCode: String) {
        val cleanUrl = serverUrlInput.trim().trimEnd('/')
        val cleanCode = pairingCode.trim()
        if (cleanUrl.isEmpty() || cleanCode.length != 6) {
            showToast("Masukkan URL server dan kode 6-digit dari web RELOKA.")
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isSyncingServer = true, serverUrl = cleanUrl) }
            runCatching {
                val healthy = RelokaApiClient.checkHealth(cleanUrl)
                if (!healthy) {
                    throw IllegalStateException("Server RELOKA tidak dapat dijangkau di $cleanUrl")
                }
                val pairing = RelokaApiClient.exchangePairingCode(cleanUrl, cleanCode)
                val bootstrap = RelokaApiClient.fetchBootstrap(cleanUrl, pairing.token)
                Pair(pairing.token, bootstrap)
            }.onSuccess { (token, payload) ->
                sessionToken = token
                _uiState.update { state ->
                    state.copy(
                        serverPaired = true,
                        isSyncingServer = false,
                        userProfile = payload.userProfile,
                        walletBalance = payload.walletBalance,
                        relokaPoints = payload.relokaPoints,
                        driverBalance = payload.driverBalance,
                        driverProfile = payload.driverProfile,
                        web3Wallet = payload.web3Wallet,
                        savedAddresses = payload.savedAddresses.ifEmpty { state.savedAddresses },
                        orders = payload.orders.ifEmpty { state.orders },
                        chatThreads = payload.chatThreads.ifEmpty { state.chatThreads },
                        walletTransactions = payload.walletTransactions.ifEmpty { state.walletTransactions },
                        notifications = payload.notifications.ifEmpty { state.notifications },
                        toastMessage = "Terhubung & tersinkronisasi dengan server RELOKA!"
                    )
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isSyncingServer = false,
                        toastMessage = err.message ?: "Gagal menyambungkan ke server RELOKA."
                    )
                }
            }
        }
    }

    fun disconnectServerSession() {
        sessionToken = null
        _uiState.update {
            it.copy(
                serverPaired = false,
                toastMessage = "Sesi sinkronisasi server diputuskan."
            )
        }
    }

    fun showToast(message: String) {
        _uiState.update { it.copy(toastMessage = message) }
    }

    fun clearToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }

    fun toggleDarkMode() {
        _uiState.update {
            val next = !it.isDarkMode
            it.copy(
                isDarkMode = next,
                toastMessage = if (next) "Mode Gelap diaktifkan" else "Mode Terang diaktifkan"
            )
        }
    }

    fun switchAppMode(mode: AppMode) {
        _uiState.update {
            it.copy(
                appMode = mode,
                toastMessage = if (mode == AppMode.DRIVER) {
                    "Beralih ke Mode Mitra Driver RELOKA"
                } else {
                    "Kembali ke Mode Pengguna RELOKA"
                }
            )
        }
    }

    fun selectUserTab(tab: UserTab) {
        _uiState.update {
            it.copy(
                activeUserTab = tab,
                activeChatThreadId = if (tab != UserTab.CHAT) null else it.activeChatThreadId
            )
        }
    }

    fun selectDriverTab(tab: DriverTab) {
        _uiState.update { it.copy(activeDriverTab = tab) }
    }

    fun setCurrentLocation(locationId: String) {
        _uiState.update { it.copy(currentLocationId = locationId) }
    }

    fun markAllNotificationsRead() {
        _uiState.update { state ->
            state.copy(
                notifications = state.notifications.map { it.copy(unread = false) },
                toastMessage = "Semua notifikasi ditandai sudah dibaca"
            )
        }
    }

    fun topUpWallet(amount: Long) {
        if (amount <= 0L) return
        _uiState.update { state ->
            val newTx = WalletTransaction(
                id = "wt-${System.currentTimeMillis()}",
                title = "Isi Saldo RelokaPay",
                date = "Baru saja",
                amount = amount,
                type = WalletTxType.TOPUP
            )
            state.copy(
                walletBalance = state.walletBalance + amount,
                walletTransactions = listOf(newTx) + state.walletTransactions,
                toastMessage = "Saldo RelokaPay bertambah ${RelokaRepository.formatRupiah(amount)}"
            )
        }

        val token = sessionToken ?: return
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            runCatching { RelokaApiClient.topUpWallet(url, token, amount) }
                .onSuccess { serverBalance ->
                    _uiState.update { it.copy(walletBalance = serverBalance) }
                }
        }
    }

    fun openBooking(
        serviceId: ServiceId = ServiceId.KOST,
        fleetId: FleetId? = null,
        pickupId: String? = null,
        dropoffId: String? = null,
        voucherCode: String? = null,
        cargoChips: List<String>? = null
    ) {
        _uiState.update {
            it.copy(
                isBookingOpen = true,
                bookingPrefill = BookingPrefill(
                    serviceId = serviceId,
                    fleetId = fleetId,
                    pickupId = pickupId ?: it.currentLocationId,
                    dropoffId = dropoffId,
                    voucherCode = voucherCode,
                    cargoChips = cargoChips
                )
            )
        }
    }

    fun closeBooking() {
        _uiState.update { it.copy(isBookingOpen = false) }
    }

    fun openVolumeCalculator() {
        _uiState.update { it.copy(isVolumeCalcOpen = true) }
    }

    fun closeVolumeCalculator() {
        _uiState.update { it.copy(isVolumeCalcOpen = false) }
    }

    fun applyVolumeRecommendation(
        fleetId: FleetId,
        quantities: Map<String, Int>,
        selectedChips: List<String>
    ) {
        _uiState.update { state ->
            val nextPrefill = state.bookingPrefill.copy(
                fleetId = fleetId,
                cargoChips = selectedChips
            )
            state.copy(
                volumeQuantities = quantities,
                isVolumeCalcOpen = false,
                isBookingOpen = true,
                bookingPrefill = nextPrefill,
                toastMessage = "Rekomendasi ${fleetId.displayName} diterapkan!"
            )
        }
    }

    fun openAIScanner() {
        _uiState.update { it.copy(isAIScannerOpen = true) }
    }

    fun closeAIScanner() {
        _uiState.update { it.copy(isAIScannerOpen = false) }
    }

    fun applyAIScanRecommendation(
        fleetId: FleetId,
        quantities: Map<String, Int>,
        cargoChips: List<String>
    ) {
        _uiState.update { state ->
            state.copy(
                volumeQuantities = quantities,
                isAIScannerOpen = false,
                isBookingOpen = true,
                bookingPrefill = state.bookingPrefill.copy(
                    fleetId = fleetId,
                    cargoChips = cargoChips
                ),
                toastMessage = "Hasil scan RelokaAI (${fleetId.displayName}) diterapkan!"
            )
        }
    }

    fun openAIChat() {
        _uiState.update { it.copy(isAIChatOpen = true) }
    }

    fun closeAIChat() {
        _uiState.update { it.copy(isAIChatOpen = false) }
    }

    fun sendAIChatMessage(prompt: String) {
        val clean = prompt.trim()
        if (clean.isEmpty()) return

        val userMsg = AIChatMessage(
            id = "ai-u-${System.currentTimeMillis()}",
            isUser = true,
            text = clean
        )
        _uiState.update { it.copy(aiChatMessages = it.aiChatMessages + userMsg) }

        val token = sessionToken
        if (token != null) {
            val url = _uiState.value.serverUrl
            viewModelScope.launch {
                val remote = runCatching { RelokaApiClient.askRelokaAI(url, token, clean) }.getOrNull()
                if (remote != null) {
                    val actionLabel = when (remote.actionType) {
                        "scanner" -> "Buka Scan Kamar AI"
                        "book_pickup" -> "Pilih Pickup Bak"
                        "book_suhat" -> "Pesan dari Unmer Sekarang"
                        else -> null
                    }
                    val botMsg = AIChatMessage(
                        id = "ai-b-${System.currentTimeMillis()}",
                        isUser = false,
                        text = remote.reply,
                        actionLabel = actionLabel,
                        actionType = if (remote.actionType == "book_suhat") "book_unmer" else remote.actionType
                    )
                    _uiState.update { it.copy(aiChatMessages = it.aiChatMessages + botMsg) }
                    return@launch
                }
                appendLocalAIChatReply(clean)
            }
        } else {
            appendLocalAIChatReply(clean)
        }
    }

    private fun appendLocalAIChatReply(clean: String) {
        val lower = clean.lowercase()
        val (reply, actionLabel, actionType) = when {
            "scan" in lower || "foto" in lower || "kamar" in lower -> Triple(
                "Yuk pakai fitur Scan Kamar RelokaAI! Foto kamarmu otomatis dihitung dalam m3 & kg untuk menentukan Blind Van atau Pickup Bak.",
                "Buka Scan Kamar AI",
                "scanner"
            )
            "unmer" in lower || "dieng" in lower || "bandulan" in lower -> Triple(
                "Mahasiswa UNMER mendapat prioritas jemput < 8 menit di Jl. Terusan Dieng & Bandulan! Pakai kode voucher UNMERHEMAT untuk potongan Rp 20.000.",
                "Pesan dari Unmer Sekarang",
                "book_unmer"
            )
            "kulkas" in lower || "lemari" in lower || "springbed" in lower -> Triple(
                "Untuk kulkas, lemari 2 pintu, atau springbed, wajib pilih Pickup Bak (mulai Rp 115.000) agar barang berdiri tegak & aman.",
                "Pilih Pickup Bak",
                "book_pickup"
            )
            "packing" in lower || "hujan" in lower || "tips" in lower -> Triple(
                "Di Malang sering turun hujan sore hari! Gunakan Blind Van (tertutup rapat) dan aktifkan add-on Paket Kardus & Bubble Wrap (+Rp 25.000) + Proteksi Escrow.",
                null,
                "none"
            )
            else -> Triple(
                "Estimasi pindahan kost Malang mulai Rp 65.000 (Blind Van anti hujan) atau Rp 18.000 (Motor Box). Gunakan kode UNMERHEMAT atau MABAMALANG untuk diskon langsung!",
                "Buat Pesanan Baru",
                "book_unmer"
            )
        }

        val botMsg = AIChatMessage(
            id = "ai-b-${System.currentTimeMillis() + 1}",
            isUser = false,
            text = reply,
            actionLabel = actionLabel,
            actionType = actionType
        )
        _uiState.update { it.copy(aiChatMessages = it.aiChatMessages + botMsg) }
    }

    fun confirmOrder(payload: BookingConfirmPayload) {
        val orderId = "RLK-${(1000..9999).random()}"
        val txHash = RelokaRepository.generateTxHash(orderId)
        val rlkReward = if (payload.escrowProtected) 35 else 15

        val newOrder = OrderRecord(
            id = orderId,
            createdAt = "Baru saja",
            serviceId = payload.serviceId,
            fleetId = payload.fleetId,
            pickup = payload.pickup,
            dropoff = payload.dropoff,
            pickupFloor = payload.pickupFloor,
            dropoffFloor = payload.dropoffFloor,
            distanceKm = payload.distanceKm,
            durationMin = payload.durationMin,
            helpersCount = payload.helpersCount,
            packingBundle = payload.packingBundle,
            insurance = payload.insurance,
            cargoItems = payload.cargoItems,
            cargoPhotoAttached = payload.cargoPhotoAttached,
            driverNotes = payload.driverNotes,
            voucherCode = payload.voucherCode,
            discountAmount = payload.discountAmount,
            paymentMethod = payload.paymentMethod,
            baseFare = payload.baseFare,
            distanceFare = payload.distanceFare,
            addonsFare = payload.addonsFare,
            totalPrice = payload.totalPrice,
            status = OrderStatus.SEARCHING,
            driver = _uiState.value.driverProfile,
            escrowProtected = payload.escrowProtected,
            escrowStatus = EscrowStatus.LOCKED,
            escrowTxHash = txHash,
            escrowContractAddress = RelokaRepository.ESCROW_CONTRACT_ADDRESS,
            escrowNetwork = payload.escrowNetwork,
            escrowBlockNumber = 64820000L + (100..999).random(),
            escrowLockedAt = "Baru saja",
            rlkEarned = rlkReward
        )

        _uiState.update { state ->
            val shouldDeduct = payload.paymentMethod == PaymentMethodId.RELOKAPAY
            val newBalance = if (shouldDeduct) {
                (state.walletBalance - payload.totalPrice).coerceAtLeast(0L)
            } else {
                state.walletBalance
            }
            val newTxs = if (shouldDeduct) {
                listOf(
                    WalletTransaction(
                        id = "wt-${System.currentTimeMillis()}",
                        title = "Escrow Pesanan #$orderId",
                        date = "Baru saja",
                        amount = -payload.totalPrice,
                        type = WalletTxType.PAYMENT
                    )
                ) + state.walletTransactions
            } else {
                state.walletTransactions
            }

            state.copy(
                orders = listOf(newOrder) + state.orders,
                walletBalance = newBalance,
                walletTransactions = newTxs,
                isBookingOpen = false,
                trackingOrderId = orderId,
                toastMessage = if (payload.escrowProtected) {
                    "Pesanan #$orderId terkunci di RelokaChain Escrow!"
                } else {
                    "Pesanan #$orderId dibuat! Mencari Mitra Driver..."
                }
            )
        }

        val token = sessionToken
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            if (token != null) {
                runCatching { RelokaApiClient.createOrder(url, token, newOrder) }
            }
            delay(2400L)
            _uiState.update { state ->
                val updated = state.orders.map {
                    if (it.id == orderId && it.status == OrderStatus.SEARCHING) {
                        it.copy(status = OrderStatus.PICKUP)
                    } else it
                }
                state.copy(orders = updated)
            }
            if (token != null) {
                runCatching { RelokaApiClient.updateOrderStatus(url, token, orderId, OrderStatus.PICKUP) }
            }
        }
    }

    fun openTracking(orderId: String) {
        _uiState.update { it.copy(trackingOrderId = orderId) }
    }

    fun closeTracking() {
        _uiState.update { it.copy(trackingOrderId = null) }
    }

    fun updateOrderStatus(orderId: String, nextStatus: OrderStatus) {
        _uiState.update { state ->
            val updated = state.orders.map { order ->
                if (order.id == orderId) {
                    order.copy(
                        status = nextStatus,
                        escrowStatus = if (nextStatus == OrderStatus.COMPLETED) EscrowStatus.RELEASED else order.escrowStatus,
                        escrowReleasedAt = if (nextStatus == OrderStatus.COMPLETED) "Baru saja" else order.escrowReleasedAt
                    )
                } else order
            }
            state.copy(
                orders = updated,
                toastMessage = "Status pesanan #$orderId: ${nextStatus.label}"
            )
        }

        val token = sessionToken ?: return
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            runCatching { RelokaApiClient.updateOrderStatus(url, token, orderId, nextStatus) }
        }
    }

    fun saveOrderManifest(orderId: String, checklist: List<ManifestChecklistItem>) {
        val hash = RelokaRepository.generateManifestHash(orderId + checklist.size)
        _uiState.update { state ->
            val updated = state.orders.map {
                if (it.id == orderId) {
                    it.copy(
                        manifestHash = hash,
                        manifestTimestamp = "Baru saja",
                        manifestChecklist = checklist
                    )
                } else it
            }
            state.copy(
                orders = updated,
                toastMessage = "Berita Acara Digital terenkripsi ke RelokaChain!"
            )
        }

        val token = sessionToken ?: return
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            runCatching { RelokaApiClient.saveManifest(url, token, orderId, hash, checklist) }
        }
    }

    fun completeOrderWithReview(orderId: String, rating: Int, tipAmount: Long) {
        _uiState.update { state ->
            var earnedRlk = 25
            val updated = state.orders.map { order ->
                if (order.id == orderId) {
                    earnedRlk = order.rlkEarned
                    order.copy(
                        status = OrderStatus.COMPLETED,
                        rating = rating,
                        tipAmount = tipAmount,
                        escrowStatus = EscrowStatus.RELEASED,
                        escrowReleasedAt = "Baru saja"
                    )
                } else order
            }
            val nextBalance = if (tipAmount > 0L) (state.walletBalance - tipAmount).coerceAtLeast(0L) else state.walletBalance
            state.copy(
                orders = updated,
                walletBalance = nextBalance,
                relokaPoints = state.relokaPoints + 150,
                web3Wallet = state.web3Wallet.copy(rlkBalance = state.web3Wallet.rlkBalance + earnedRlk),
                trackingOrderId = null,
                activeUserTab = UserTab.ORDERS,
                toastMessage = "Escrow cair! +150 RelokaPoints & +$earnedRlk RLK Token."
            )
        }

        val token = sessionToken ?: return
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            runCatching { RelokaApiClient.completeOrder(url, token, orderId, rating, tipAmount) }
        }
    }

    fun cancelScheduledOrder(orderId: String) {
        _uiState.update { state ->
            state.copy(
                orders = state.orders.filterNot { it.id == orderId },
                toastMessage = "Pesanan terjadwal #$orderId dibatalkan."
            )
        }
    }

    fun selectChatThread(threadId: String?) {
        _uiState.update { state ->
            val updated = if (threadId != null) {
                state.chatThreads.map { if (it.id == threadId) it.copy(unread = 0) else it }
            } else {
                state.chatThreads
            }
            state.copy(activeChatThreadId = threadId, chatThreads = updated)
        }
    }

    fun sendUserChatMessage(threadId: String, text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return

        val msg = ChatMessage(
            id = "m-${System.currentTimeMillis()}",
            sender = ChatSender.USER,
            text = clean,
            timestamp = "Baru saja"
        )
        _uiState.update { state ->
            state.copy(
                chatThreads = state.chatThreads.map {
                    if (it.id == threadId) it.copy(messages = it.messages + msg) else it
                }
            )
        }

        val token = sessionToken
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            if (token != null) {
                runCatching {
                    RelokaApiClient.sendChatMessage(url, token, threadId, "user", clean, "Baru saja")
                }
            }
            delay(1100L)
            val replyText = if (threadId == "thread-budi") {
                "Siap Kak, terima kasih infonya! Saya langsung koordinasikan di lokasi Unmer / titik jemput."
            } else {
                "Terima kasih telah menghubungi RelokaCare Malang. Tim kami siap membantu kendala Anda."
            }
            val reply = ChatMessage(
                id = "m-${System.currentTimeMillis()}",
                sender = ChatSender.DRIVER,
                text = replyText,
                timestamp = "Baru saja"
            )
            _uiState.update { state ->
                state.copy(
                    chatThreads = state.chatThreads.map {
                        if (it.id == threadId) it.copy(messages = it.messages + reply) else it
                    }
                )
            }
        }
    }

    fun updateUserProfile(profile: UserProfile) {
        _uiState.update {
            it.copy(
                userProfile = profile,
                toastMessage = "Profil akun berhasil diperbarui"
            )
        }
        val token = sessionToken ?: return
        val url = _uiState.value.serverUrl
        viewModelScope.launch {
            runCatching { RelokaApiClient.updateProfile(url, token, profile) }
        }
    }

    fun redeemPoints(cost: Int) {
        _uiState.update { state ->
            if (state.relokaPoints < cost) {
                return@update state.copy(toastMessage = "RelokaPoints belum mencukupi")
            }
            val bonusSaldo = (cost / 500) * 10_000L
            state.copy(
                relokaPoints = state.relokaPoints - cost,
                walletBalance = state.walletBalance + bonusSaldo,
                toastMessage = "$cost Poin ditukar menjadi saldo ${RelokaRepository.formatRupiah(bonusSaldo)}!"
            )
        }
    }

    fun connectWeb3Wallet(provider: String) {
        _uiState.update { state ->
            state.copy(
                web3Wallet = state.web3Wallet.copy(
                    connected = true,
                    provider = provider,
                    address = "0x71C...9A4F"
                ),
                toastMessage = "$provider terhubung ke RelokaChain (${state.web3Wallet.network.label})!"
            )
        }
    }

    fun disconnectWeb3Wallet() {
        _uiState.update { state ->
            state.copy(
                web3Wallet = state.web3Wallet.copy(connected = false, provider = null, address = null),
                toastMessage = "Wallet Web3 diputuskan"
            )
        }
    }

    fun switchWeb3Network(network: BlockchainNetwork) {
        _uiState.update { state ->
            state.copy(
                web3Wallet = state.web3Wallet.copy(network = network),
                toastMessage = "Jaringan diubah ke ${network.label}"
            )
        }
    }

    fun redeemRlkTokens(cost: Int) {
        _uiState.update { state ->
            if (state.web3Wallet.rlkBalance < cost) {
                return@update state.copy(toastMessage = "Saldo RLK Token belum cukup")
            }
            val cashback = cost * 500L
            state.copy(
                web3Wallet = state.web3Wallet.copy(rlkBalance = state.web3Wallet.rlkBalance - cost),
                walletBalance = state.walletBalance + cashback,
                toastMessage = "$cost RLK ditukar menjadi ${RelokaRepository.formatRupiah(cashback)} ke RelokaPay!"
            )
        }
    }

    fun addSavedAddress(address: SavedAddress) {
        _uiState.update {
            it.copy(
                savedAddresses = listOf(address) + it.savedAddresses,
                toastMessage = "Alamat '${address.label}' disimpan"
            )
        }
    }

    fun deleteSavedAddress(id: String) {
        _uiState.update {
            it.copy(
                savedAddresses = it.savedAddresses.filterNot { addr -> addr.id == id },
                toastMessage = "Alamat tersimpan dihapus"
            )
        }
    }

    // Mode Mitra Driver Actions
    fun toggleDriverOnline(online: Boolean) {
        _uiState.update {
            it.copy(
                driverOnline = online,
                toastMessage = if (online) "Status Mitra: ONLINE siap terima order Unmer & Malang" else "Status Mitra: OFFLINE"
            )
        }
    }

    fun acceptIncomingDriverSampleOrder() {
        val unmer = RelokaRepository.malangLocations[0]
        val suhat = RelokaRepository.malangLocations[2]
        val newOrder = OrderRecord(
            id = "RLK-${(2000..9999).random()}",
            createdAt = "Baru saja",
            serviceId = ServiceId.KOST,
            fleetId = FleetId.BLIND_VAN,
            pickup = unmer,
            dropoff = suhat,
            pickupFloor = FloorOption.LANTAI_2,
            dropoffFloor = FloorOption.LANTAI_1,
            distanceKm = 5.2,
            durationMin = 17,
            helpersCount = 1,
            packingBundle = false,
            insurance = true,
            cargoItems = listOf("Kasur", "Kardus Pakaian", "Meja Kerja"),
            cargoPhotoAttached = true,
            driverNotes = "Mahasiswa UNMER pindahan dari Kost Dieng menuju Suhat.",
            paymentMethod = PaymentMethodId.RELOKAPAY,
            baseFare = 65_000L,
            distanceFare = 23_400L,
            addonsFare = 40_000L,
            totalPrice = 128_400L,
            status = OrderStatus.PICKUP,
            driver = _uiState.value.driverProfile,
            escrowProtected = true,
            escrowStatus = EscrowStatus.LOCKED,
            escrowTxHash = RelokaRepository.generateTxHash("driver-${System.currentTimeMillis()}"),
            escrowLockedAt = "Baru saja",
            rlkEarned = 35
        )
        _uiState.update {
            it.copy(
                orders = listOf(newOrder) + it.orders,
                toastMessage = "Order UNMER #${newOrder.id} diterima! Menuju lokasi jemput."
            )
        }
    }

    fun withdrawDriverEarnings(amount: Long, bankName: String) {
        _uiState.update { state ->
            if (amount <= 0L || amount > state.driverBalance) {
                return@update state.copy(toastMessage = "Nominal penarikan tidak valid")
            }
            state.copy(
                driverBalance = state.driverBalance - amount,
                toastMessage = "Penarikan ${RelokaRepository.formatRupiah(amount)} ke $bankName diproses!"
            )
        }
    }

    fun sendDriverChatMessage(text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        val msg = ChatMessage(
            id = "dm-${System.currentTimeMillis()}",
            sender = ChatSender.DRIVER,
            text = clean,
            timestamp = "Baru saja"
        )
        _uiState.update { state ->
            state.copy(
                chatThreads = state.chatThreads.map {
                    if (it.id == "thread-budi") it.copy(messages = it.messages + msg) else it
                },
                toastMessage = "Pesan terkirim ke penumpang"
            )
        }
    }

    fun updateDriverProfile(profile: DriverProfile) {
        _uiState.update {
            it.copy(
                driverProfile = profile,
                toastMessage = "Profil Mitra Driver diperbarui"
            )
        }
    }
}
