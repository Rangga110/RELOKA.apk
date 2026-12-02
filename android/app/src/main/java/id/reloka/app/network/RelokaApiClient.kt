package id.reloka.app.network

import id.reloka.app.data.RelokaRepository
import id.reloka.app.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

data class ServerPairingResult(
    val token: String,
    val uid: String,
    val email: String,
    val name: String?
)

data class ServerBootstrapPayload(
    val userProfile: UserProfile,
    val walletBalance: Long,
    val relokaPoints: Int,
    val driverBalance: Long,
    val driverProfile: DriverProfile,
    val web3Wallet: Web3WalletState,
    val savedAddresses: List<SavedAddress>,
    val orders: List<OrderRecord>,
    val chatThreads: List<ChatThread>,
    val walletTransactions: List<WalletTransaction>,
    val notifications: List<NotificationItem>
)

data class ServerAIChatResult(
    val reply: String,
    val actionType: String
)

object RelokaApiClient {

    private suspend fun requestJson(
        baseUrl: String,
        path: String,
        method: String = "GET",
        token: String? = null,
        body: JSONObject? = null
    ): JSONObject = withContext(Dispatchers.IO) {
        val cleanBase = baseUrl.trim().trimEnd('/')
        val url = URL("$cleanBase$path")
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 12_000
            readTimeout = 20_000
            setRequestProperty("Accept", "application/json")
            if (!token.isNullOrBlank()) {
                setRequestProperty("Authorization", "Bearer $token")
            }
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            }
        }

        try {
            if (body != null) {
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                    writer.write(body.toString())
                    writer.flush()
                }
            }

            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else (conn.errorStream ?: conn.inputStream)
            val text = BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { it.readText() }
            val json = if (text.isBlank()) JSONObject() else JSONObject(text)

            if (code !in 200..299) {
                throw IllegalStateException(json.optString("error", "Permintaan server gagal ($code)"))
            }
            json
        } finally {
            conn.disconnect()
        }
    }

    suspend fun checkHealth(baseUrl: String): Boolean = runCatching {
        val res = requestJson(baseUrl, "/api/health", method = "GET")
        res.optBoolean("ok", false)
    }.getOrDefault(false)

    suspend fun exchangePairingCode(baseUrl: String, code: String): ServerPairingResult {
        val body = JSONObject().put("code", code.trim())
        val res = requestJson(baseUrl, "/api/mobile/exchange-code", method = "POST", body = body)
        return ServerPairingResult(
            token = res.getString("token"),
            uid = res.getString("uid"),
            email = res.getString("email"),
            name = res.optString("name").takeIf { it.isNotBlank() }
        )
    }

    suspend fun fetchBootstrap(baseUrl: String, token: String): ServerBootstrapPayload {
        val res = requestJson(baseUrl, "/api/bootstrap", method = "GET", token = token)

        val up = res.getJSONObject("userProfile")
        val userProfile = UserProfile(
            name = up.optString("name", "Sobat Reloka"),
            email = up.optString("email", ""),
            phone = up.optString("phone", "0857-9012-3488"),
            campusOrJob = up.optString("campusOrJob", "Universitas Merdeka Malang (UNMER)"),
            nimOrId = up.optString("nimOrId", "-"),
            ktmVerified = up.optBoolean("ktmVerified", true)
        )

        val dp = res.getJSONObject("driverProfile")
        val driverProfile = DriverProfile(
            name = dp.optString("name", "Budi Santoso"),
            plate = dp.optString("plate", "N 8492 AB"),
            vehicle = dp.optString("vehicle", "Daihatsu Gran Max Blind Van"),
            rating = dp.optDouble("rating", 4.9),
            tripsCount = dp.optInt("tripsCount", 412),
            phone = dp.optString("phone", "0812-3345-8890")
        )

        val w3 = res.optJSONObject("web3Wallet") ?: JSONObject()
        val netLabel = w3.optString("network", "Polygon PoS")
        val web3Wallet = Web3WalletState(
            connected = w3.optBoolean("connected", false),
            provider = w3.optString("provider").takeIf { it.isNotBlank() && it != "null" },
            address = w3.optString("address").takeIf { it.isNotBlank() && it != "null" },
            network = if (netLabel.contains("Base", ignoreCase = true)) BlockchainNetwork.BASE_L2 else BlockchainNetwork.POLYGON_POS,
            rlkBalance = w3.optInt("rlkBalance", 145)
        )

        val savedAddresses = parseSavedAddresses(res.optJSONArray("savedAddresses"))
        val orders = parseOrders(res.optJSONArray("orders"), driverProfile)
        val chatThreads = parseChatThreads(res.optJSONArray("chatThreads"))
        val walletTxs = parseWalletTxs(res.optJSONArray("walletTransactions"))
        val notifications = parseNotifications(res.optJSONArray("notifications"))

        return ServerBootstrapPayload(
            userProfile = userProfile,
            walletBalance = res.optLong("walletBalance", 250_000L),
            relokaPoints = res.optInt("relokaPoints", 1250),
            driverBalance = res.optLong("driverBalance", 645_000L),
            driverProfile = driverProfile,
            web3Wallet = web3Wallet,
            savedAddresses = savedAddresses,
            orders = orders,
            chatThreads = chatThreads,
            walletTransactions = walletTxs,
            notifications = notifications
        )
    }

    suspend fun topUpWallet(baseUrl: String, token: String, amount: Long): Long {
        val res = requestJson(
            baseUrl,
            "/api/wallet/topup",
            method = "POST",
            token = token,
            body = JSONObject().put("amount", amount)
        )
        return res.optLong("walletBalance", amount)
    }

    suspend fun updateProfile(baseUrl: String, token: String, profile: UserProfile) {
        val body = JSONObject()
            .put("name", profile.name)
            .put("email", profile.email)
            .put("phone", profile.phone)
            .put("campusOrJob", profile.campusOrJob)
            .put("nimOrId", profile.nimOrId)
            .put("ktmVerified", profile.ktmVerified)
        requestJson(baseUrl, "/api/profile", method = "PUT", token = token, body = body)
    }

    suspend fun createOrder(baseUrl: String, token: String, order: OrderRecord) {
        val body = JSONObject()
            .put("id", order.id)
            .put("createdAt", order.createdAt)
            .put("serviceId", mapServiceIdToApi(order.serviceId))
            .put("fleetId", mapFleetIdToApi(order.fleetId))
            .put("pickup", locationToJson(order.pickup))
            .put("dropoff", locationToJson(order.dropoff))
            .put("pickupFloor", order.pickupFloor.label)
            .put("dropoffFloor", order.dropoffFloor.label)
            .put("distanceKm", order.distanceKm)
            .put("durationMin", order.durationMin)
            .put("helpersCount", order.helpersCount)
            .put("packingBundle", order.packingBundle)
            .put("insurance", order.insurance)
            .put("cargoItems", JSONArray(order.cargoItems))
            .put("cargoPhotoAttached", order.cargoPhotoAttached)
            .put("driverNotes", order.driverNotes)
            .put("voucherCode", order.voucherCode ?: JSONObject.NULL)
            .put("discountAmount", order.discountAmount)
            .put("paymentMethod", mapPaymentToApi(order.paymentMethod))
            .put("baseFare", order.baseFare)
            .put("distanceFare", order.distanceFare)
            .put("addonsFare", order.addonsFare)
            .put("totalPrice", order.totalPrice)
            .put("status", mapStatusToApi(order.status))
            .put("driver", JSONObject()
                .put("name", order.driver.name)
                .put("plate", order.driver.plate)
                .put("vehicle", order.driver.vehicle)
                .put("rating", order.driver.rating)
                .put("tripsCount", order.driver.tripsCount)
                .put("phone", order.driver.phone)
                .put("avatarUrl", "/src/assets/images/reloka_driver_budi_1796146986005.jpg"))
            .put("escrowProtected", order.escrowProtected)
            .put("escrowStatus", order.escrowStatus.name)
            .put("escrowTxHash", order.escrowTxHash)
            .put("escrowContractAddress", order.escrowContractAddress)
            .put("escrowNetwork", order.escrowNetwork.label)
            .put("escrowBlockNumber", order.escrowBlockNumber)
            .put("escrowLockedAt", order.escrowLockedAt)
            .put("rlkEarned", order.rlkEarned)

        requestJson(baseUrl, "/api/orders", method = "POST", token = token, body = body)
    }

    suspend fun updateOrderStatus(baseUrl: String, token: String, orderId: String, status: OrderStatus) {
        requestJson(
            baseUrl,
            "/api/orders/$orderId/status",
            method = "PATCH",
            token = token,
            body = JSONObject().put("status", mapStatusToApi(status))
        )
    }

    suspend fun saveManifest(
        baseUrl: String,
        token: String,
        orderId: String,
        manifestHash: String,
        checklist: List<ManifestChecklistItem>
    ) {
        val arr = JSONArray()
        checklist.forEach {
            arr.put(
                JSONObject()
                    .put("item", it.item)
                    .put("condition", it.condition)
                    .put("verified", it.verified)
            )
        }
        requestJson(
            baseUrl,
            "/api/orders/$orderId/manifest",
            method = "PUT",
            token = token,
            body = JSONObject().put("manifestHash", manifestHash).put("checklist", arr)
        )
    }

    suspend fun completeOrder(baseUrl: String, token: String, orderId: String, rating: Int, tipAmount: Long) {
        requestJson(
            baseUrl,
            "/api/orders/$orderId/complete",
            method = "POST",
            token = token,
            body = JSONObject().put("rating", rating).put("tipAmount", tipAmount).put("tags", JSONArray())
        )
    }

    suspend fun sendChatMessage(
        baseUrl: String,
        token: String,
        threadId: String,
        sender: String,
        text: String,
        timestamp: String
    ) {
        requestJson(
            baseUrl,
            "/api/chat/$threadId/messages",
            method = "POST",
            token = token,
            body = JSONObject().put("sender", sender).put("text", text).put("timestamp", timestamp)
        )
    }

    suspend fun askRelokaAI(baseUrl: String, token: String, message: String): ServerAIChatResult {
        val res = requestJson(
            baseUrl,
            "/api/ai/chat",
            method = "POST",
            token = token,
            body = JSONObject().put("message", message).put("history", JSONArray())
        )
        return ServerAIChatResult(
            reply = res.optString("reply", "RelokaAI siap membantu pindahanmu di Malang."),
            actionType = res.optString("actionType", "none")
        )
    }

    private fun locationToJson(loc: MalangLocation): JSONObject = JSONObject()
        .put("id", loc.id)
        .put("name", loc.name)
        .put("area", loc.area)
        .put("address", loc.address)
        .put("x", (loc.mapX * 340).toInt())
        .put("y", (loc.mapY * 200).toInt())
        .put("lat", -7.9666)
        .put("lng", 112.6326)

    private fun parseLocation(obj: JSONObject?): MalangLocation {
        val id = obj?.optString("id") ?: "unmer"
        return RelokaRepository.malangLocations.find { it.id == id } ?: MalangLocation(
            id = id,
            name = obj?.optString("name", "Malang") ?: "Malang",
            area = obj?.optString("area", "Malang") ?: "Malang",
            address = obj?.optString("address", "Kota Malang") ?: "Kota Malang",
            mapX = 0.35f,
            mapY = 0.5f
        )
    }

    private fun parseSavedAddresses(arr: JSONArray?): List<SavedAddress> {
        if (arr == null) return emptyList()
        return List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            val floorStr = o.optString("floor", FloorOption.LANTAI_1.label)
            SavedAddress(
                id = o.optString("id", "addr-$i"),
                label = o.optString("label", "Alamat"),
                locationId = o.optString("locationId", "unmer"),
                detail = o.optString("detail", ""),
                floor = FloorOption.entries.find { it.label == floorStr } ?: FloorOption.LANTAI_1
            )
        }
    }

    private fun parseOrders(arr: JSONArray?, fallbackDriver: DriverProfile): List<OrderRecord> {
        if (arr == null) return emptyList()
        return List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            val drv = o.optJSONObject("driver")
            val cargoArr = o.optJSONArray("cargoItems")
            val cargo = if (cargoArr == null) emptyList() else List(cargoArr.length()) { idx -> cargoArr.optString(idx) }
            val net = o.optString("escrowNetwork", "Polygon PoS")

            OrderRecord(
                id = o.optString("id", "RLK-${9000 + i}"),
                createdAt = o.optString("createdAt", "Baru saja"),
                scheduledFor = o.optString("scheduledFor").takeIf { it.isNotBlank() && it != "null" },
                serviceId = parseServiceId(o.optString("serviceId", "kost")),
                fleetId = parseFleetId(o.optString("fleetId", "blind_van")),
                pickup = parseLocation(o.optJSONObject("pickup")),
                dropoff = parseLocation(o.optJSONObject("dropoff")),
                pickupFloor = FloorOption.entries.find { it.label == o.optString("pickupFloor") } ?: FloorOption.LANTAI_1,
                dropoffFloor = FloorOption.entries.find { it.label == o.optString("dropoffFloor") } ?: FloorOption.LANTAI_1,
                distanceKm = o.optDouble("distanceKm", 4.5),
                durationMin = o.optInt("durationMin", 15),
                helpersCount = o.optInt("helpersCount", 0),
                packingBundle = o.optBoolean("packingBundle", false),
                insurance = o.optBoolean("insurance", true),
                cargoItems = cargo,
                cargoPhotoAttached = o.optBoolean("cargoPhotoAttached", false),
                driverNotes = o.optString("driverNotes", ""),
                voucherCode = o.optString("voucherCode").takeIf { it.isNotBlank() && it != "null" },
                discountAmount = o.optLong("discountAmount", 0L),
                paymentMethod = parsePaymentMethod(o.optString("paymentMethod", "relokapay")),
                baseFare = o.optLong("baseFare", 65_000L),
                distanceFare = o.optLong("distanceFare", 20_000L),
                addonsFare = o.optLong("addonsFare", 0L),
                totalPrice = o.optLong("totalPrice", 85_000L),
                status = parseOrderStatus(o.optString("status", "pickup")),
                driver = if (drv == null) fallbackDriver else DriverProfile(
                    name = drv.optString("name", fallbackDriver.name),
                    plate = drv.optString("plate", fallbackDriver.plate),
                    vehicle = drv.optString("vehicle", fallbackDriver.vehicle),
                    rating = drv.optDouble("rating", 4.9),
                    tripsCount = drv.optInt("tripsCount", 412),
                    phone = drv.optString("phone", fallbackDriver.phone)
                ),
                escrowProtected = o.optBoolean("escrowProtected", true),
                escrowStatus = if (o.optString("escrowStatus") == "RELEASED") EscrowStatus.RELEASED else EscrowStatus.LOCKED,
                escrowTxHash = o.optString("escrowTxHash", RelokaRepository.generateTxHash("order-$i")),
                escrowContractAddress = o.optString("escrowContractAddress", RelokaRepository.ESCROW_CONTRACT_ADDRESS),
                escrowNetwork = if (net.contains("Base", ignoreCase = true)) BlockchainNetwork.BASE_L2 else BlockchainNetwork.POLYGON_POS,
                escrowBlockNumber = o.optLong("escrowBlockNumber", 64819512L),
                escrowLockedAt = o.optString("escrowLockedAt", ""),
                escrowReleasedAt = o.optString("escrowReleasedAt").takeIf { it.isNotBlank() && it != "null" },
                manifestHash = o.optString("manifestHash").takeIf { it.isNotBlank() && it != "null" },
                manifestTimestamp = o.optString("manifestTimestamp").takeIf { it.isNotBlank() && it != "null" },
                rlkEarned = o.optInt("rlkEarned", 25)
            )
        }
    }

    private fun parseChatThreads(arr: JSONArray?): List<ChatThread> {
        if (arr == null) return emptyList()
        return List(arr.length()) { i ->
            val t = arr.getJSONObject(i)
            val msgsArr = t.optJSONArray("messages")
            val msgs = if (msgsArr == null) emptyList() else List(msgsArr.length()) { mIdx ->
                val m = msgsArr.getJSONObject(mIdx)
                val s = when (m.optString("sender")) {
                    "user" -> ChatSender.USER
                    "system" -> ChatSender.SYSTEM
                    else -> ChatSender.DRIVER
                }
                ChatMessage(
                    id = m.optString("id", "m-$mIdx"),
                    sender = s,
                    text = m.optString("text", ""),
                    timestamp = m.optString("timestamp", "")
                )
            }
            ChatThread(
                id = t.optString("id", "thread-$i"),
                name = t.optString("name", "Chat"),
                role = t.optString("role", ""),
                plate = t.optString("plate").takeIf { it.isNotBlank() && it != "null" },
                online = t.optBoolean("online", true),
                unread = t.optInt("unread", 0),
                messages = msgs
            )
        }
    }

    private fun parseWalletTxs(arr: JSONArray?): List<WalletTransaction> {
        if (arr == null) return emptyList()
        return List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            val t = when (o.optString("type")) {
                "topup" -> WalletTxType.TOPUP
                "cashback" -> WalletTxType.CASHBACK
                else -> WalletTxType.PAYMENT
            }
            WalletTransaction(
                id = o.optString("id", "wt-$i"),
                title = o.optString("title", "Transaksi"),
                date = o.optString("date", ""),
                amount = o.optLong("amount", 0L),
                type = t
            )
        }
    }

    private fun parseNotifications(arr: JSONArray?): List<NotificationItem> {
        if (arr == null) return emptyList()
        return List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            NotificationItem(
                id = o.optString("id", "n-$i"),
                title = o.optString("title", ""),
                body = o.optString("body", ""),
                time = o.optString("time", ""),
                unread = o.optBoolean("unread", false)
            )
        }
    }

    private fun mapServiceIdToApi(id: ServiceId) = when (id) {
        ServiceId.KOST -> "kost"
        ServiceId.APARTEMEN -> "apartemen"
        ServiceId.BARANG_BESAR -> "barang_besar"
        ServiceId.PACKING -> "packing"
    }

    private fun parseServiceId(raw: String) = when (raw) {
        "apartemen" -> ServiceId.APARTEMEN
        "barang_besar" -> ServiceId.BARANG_BESAR
        "packing" -> ServiceId.PACKING
        else -> ServiceId.KOST
    }

    private fun mapFleetIdToApi(id: FleetId) = when (id) {
        FleetId.MOTOR_BOX -> "motor_box"
        FleetId.BLIND_VAN -> "blind_van"
        FleetId.PICKUP_BAK -> "pickup_bak"
        FleetId.TRUK_ENGKEL -> "truk_engkel"
    }

    private fun parseFleetId(raw: String) = when (raw) {
        "motor_box" -> FleetId.MOTOR_BOX
        "pickup_bak" -> FleetId.PICKUP_BAK
        "truk_engkel" -> FleetId.TRUK_ENGKEL
        else -> FleetId.BLIND_VAN
    }

    private fun mapPaymentToApi(pm: PaymentMethodId) = when (pm) {
        PaymentMethodId.RELOKAPAY -> "relokapay"
        PaymentMethodId.QRIS -> "qris"
        PaymentMethodId.EWALLET -> "ewallet"
        PaymentMethodId.VA -> "va"
        PaymentMethodId.TUNAI -> "tunai"
    }

    private fun parsePaymentMethod(raw: String) = when (raw) {
        "qris" -> PaymentMethodId.QRIS
        "ewallet" -> PaymentMethodId.EWALLET
        "va" -> PaymentMethodId.VA
        "tunai" -> PaymentMethodId.TUNAI
        else -> PaymentMethodId.RELOKAPAY
    }

    private fun mapStatusToApi(st: OrderStatus) = when (st) {
        OrderStatus.SEARCHING -> "searching"
        OrderStatus.PICKUP -> "pickup"
        OrderStatus.LOADING -> "loading"
        OrderStatus.TRANSIT -> "transit"
        OrderStatus.COMPLETED -> "completed"
        OrderStatus.SCHEDULED -> "scheduled"
    }

    private fun parseOrderStatus(raw: String) = when (raw) {
        "searching" -> OrderStatus.SEARCHING
        "loading" -> OrderStatus.LOADING
        "transit" -> OrderStatus.TRANSIT
        "completed" -> OrderStatus.COMPLETED
        "scheduled" -> OrderStatus.SCHEDULED
        else -> OrderStatus.PICKUP
    }
}
