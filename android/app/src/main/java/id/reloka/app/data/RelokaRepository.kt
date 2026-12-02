package id.reloka.app.data

import id.reloka.app.model.*
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.roundToLong

object RelokaRepository {

    const val ESCROW_CONTRACT_ADDRESS = "0x71C9E4a8B2109F4dC32e89A2184c92F09A4F"

    val malangLocations = listOf(
        MalangLocation(
            id = "unmer",
            name = "Kampus Unmer Malang (Bandulan / Dieng)",
            area = "Sukun, Malang",
            address = "Jl. Terusan Dieng No. 62, Pisang Candi, Kec. Sukun, Malang",
            mapX = 0.28f,
            mapY = 0.66f,
            isPriorityUnmer = true
        ),
        MalangLocation(
            id = "sumbersari",
            name = "Jl. Sumbersari (Area UB/UM)",
            area = "Lowokwaru, Malang",
            address = "Jl. Sumbersari Gg. III No. 18, Lowokwaru, Kota Malang",
            mapX = 0.39f,
            mapY = 0.47f
        ),
        MalangLocation(
            id = "suhat",
            name = "Jl. Soekarno-Hatta (Suhat)",
            area = "Lowokwaru, Malang",
            address = "Jl. Soekarno-Hatta Kav. 42, Mojolangu, Lowokwaru, Malang",
            mapX = 0.48f,
            mapY = 0.26f
        ),
        MalangLocation(
            id = "dinoyo",
            name = "Dinoyo & Area Unisma / UIN",
            area = "Lowokwaru, Malang",
            address = "Jl. MT. Haryono No. 145, Dinoyo, Lowokwaru, Malang",
            mapX = 0.24f,
            mapY = 0.28f
        ),
        MalangLocation(
            id = "sawojajar",
            name = "Perumahan Sawojajar",
            area = "Kedungkandang, Malang",
            address = "Jl. Danau Ranau Raya, Sawojajar, Kedungkandang, Malang",
            mapX = 0.84f,
            mapY = 0.61f
        ),
        MalangLocation(
            id = "sukun",
            name = "Sukun & Raya Langsep (Dekat Unmer)",
            area = "Sukun, Malang",
            address = "Jl. Raya Langsep No. 28, Sukun, Kota Malang",
            mapX = 0.31f,
            mapY = 0.80f,
            isPriorityUnmer = true
        ),
        MalangLocation(
            id = "tlogomas",
            name = "Tlogomas (Dekat UMM)",
            area = "Lowokwaru, Malang",
            address = "Jl. Raya Tlogomas No. 88, Lowokwaru, Kota Malang",
            mapX = 0.14f,
            mapY = 0.18f
        ),
        MalangLocation(
            id = "blimbing",
            name = "Blimbing & Polinema",
            area = "Blimbing, Malang",
            address = "Jl. Ahmad Yani No. 74, Blimbing, Kota Malang",
            mapX = 0.69f,
            mapY = 0.24f
        )
    )

    val services = listOf(
        ServiceOption(
            id = ServiceId.KOST,
            title = "Pindahan Kost",
            subtitle = "Prioritas Unmer & kost Malang",
            vehicleLabel = "Motor / Blind Van",
            defaultFleet = FleetId.BLIND_VAN,
            defaultPacking = false,
            defaultHelpers = 0
        ),
        ServiceOption(
            id = ServiceId.APARTEMEN,
            title = "Pindahan Kontrakan",
            subtitle = "Muat kasur & lemari sedang",
            vehicleLabel = "Pickup Bak / Van",
            defaultFleet = FleetId.PICKUP_BAK,
            defaultPacking = false,
            defaultHelpers = 1
        ),
        ServiceOption(
            id = ServiceId.BARANG_BESAR,
            title = "Angkut Barang Besar",
            subtitle = "Perabot, kulkas, springbed",
            vehicleLabel = "Engkel Box / CDE",
            defaultFleet = FleetId.TRUK_ENGKEL,
            defaultPacking = false,
            defaultHelpers = 2
        ),
        ServiceOption(
            id = ServiceId.PACKING,
            title = "Jasa Packing & Tenaga",
            subtitle = "Kardus, bubble wrap & helper",
            vehicleLabel = "Add-on Lengkap",
            defaultFleet = FleetId.BLIND_VAN,
            defaultPacking = true,
            defaultHelpers = 1
        )
    )

    val fleets = listOf(
        FleetOption(
            id = FleetId.MOTOR_BOX,
            name = "Motor Box / Kurir",
            shortName = "Motor Box",
            maxWeight = "Maks 50 kg",
            dimensions = "50 x 45 x 45 cm",
            description = "Pas untuk 1-2 kardus pakaian, rice cooker, & paket cepat",
            basePrice = 18_000L,
            perKmRate = 2_500L,
            etaMinutes = 6,
            recommendedFor = "Paket Kilat & Barang Ringan"
        ),
        FleetOption(
            id = FleetId.BLIND_VAN,
            name = "Blind Van / City Car",
            shortName = "Blind Van",
            maxWeight = "Maks 500 kg",
            dimensions = "210 x 130 x 125 cm",
            description = "Tertutup aman dari hujan. Muat koper, kasur lipat, meja belajar",
            basePrice = 65_000L,
            perKmRate = 4_500L,
            etaMinutes = 8,
            recommendedFor = "Favorit Mahasiswa UNMER"
        ),
        FleetOption(
            id = FleetId.PICKUP_BAK,
            name = "Pickup Bak / Box",
            shortName = "Pickup Bak",
            maxWeight = "Maks 1.000 kg",
            dimensions = "235 x 155 x 140 cm",
            description = "Muat lemari 2 pintu, kulkas, mesin cuci, & kasur springbed",
            basePrice = 115_000L,
            perKmRate = 6_500L,
            etaMinutes = 12,
            recommendedFor = "Kontrakan & Apartemen"
        ),
        FleetOption(
            id = FleetId.TRUK_ENGKEL,
            name = "Truk Engkel (CDE)",
            shortName = "Engkel CDE",
            maxWeight = "Maks 2.000 kg",
            dimensions = "310 x 170 x 170 cm",
            description = "Pindahan 1 rumah penuh, sofa besar, & perabot keluarga",
            basePrice = 240_000L,
            perKmRate = 9_500L,
            etaMinutes = 20,
            recommendedFor = "Pindahan Rumah Penuh"
        )
    )

    val vouchers = listOf(
        VoucherItem(
            code = "UNMERHEMAT",
            title = "Prioritas Mahasiswa UNMER",
            description = "Potongan khusus Rp 20.000 + jemput kilat area Dieng & Bandulan",
            isPercent = false,
            amount = 20_000L,
            minOrder = 40_000L
        ),
        VoucherItem(
            code = "MABAMALANG",
            title = "Diskon Mahasiswa Malang",
            description = "Potongan langsung Rp 15.000 untuk pindahan kost di Malang",
            isPercent = false,
            amount = 15_000L,
            minOrder = 50_000L
        ),
        VoucherItem(
            code = "AKHIRBULAN",
            title = "Paket Pindahan Akhir Bulan",
            description = "Diskon 20% maks Rp 25.000 untuk semua armada",
            isPercent = true,
            amount = 20L,
            maxDiscount = 25_000L,
            minOrder = 60_000L
        ),
        VoucherItem(
            code = "SUHATHEMAT",
            title = "Promo Rute Suhat & Dieng",
            description = "Potongan Rp 10.000 rute area Lowokwaru & Sukun",
            isPercent = false,
            amount = 10_000L,
            minOrder = 35_000L
        )
    )

    val promoBanners = listOf(
        PromoBanner(
            id = "promo-unmer",
            kicker = "PRIORITAS MAHASISWA UNMER",
            title = "Diskon Rp 20rb Khusus Mahasiswa UNMER!",
            subtitle = "Jemput kilat < 8 menit di area Dieng, Bandulan & Sukun. Kode: UNMERHEMAT",
            voucherCode = "UNMERHEMAT"
        ),
        PromoBanner(
            id = "promo-akhir-bulan",
            kicker = "SPESIAL AKHIR BULAN",
            title = "Paket Pindahan Kost Hemat 20%",
            subtitle = "Gratis konsultasi packing & armada Blind Van anti hujan. Kode: AKHIRBULAN",
            voucherCode = "AKHIRBULAN"
        ),
        PromoBanner(
            id = "promo-maba",
            kicker = "MAHASISWA BARU MALANG",
            title = "Pindahan Kost Praktis Tanpa Ribet",
            subtitle = "Berlaku untuk mahasiswa UNMER, UB, UM, UMM & Polinema. Kode: MABAMALANG",
            voucherCode = "MABAMALANG"
        )
    )

    val popularRoutes = listOf(
        PopularRoute(
            id = "route-unmer-suhat",
            fromId = "unmer",
            toId = "suhat",
            fromLabel = "Unmer (Dieng/Bandulan)",
            toLabel = "Soekarno-Hatta (Suhat)",
            distanceKm = 5.2,
            durationMin = 17,
            startingPrice = 88_400L,
            recommendedFleet = FleetId.BLIND_VAN
        ),
        PopularRoute(
            id = "route-unmer-sumbersari",
            fromId = "unmer",
            toId = "sumbersari",
            fromLabel = "Unmer (Dieng)",
            toLabel = "Jl. Sumbersari",
            distanceKm = 2.8,
            durationMin = 10,
            startingPrice = 77_600L,
            recommendedFleet = FleetId.BLIND_VAN
        ),
        PopularRoute(
            id = "route-sukun-dinoyo",
            fromId = "sukun",
            toId = "dinoyo",
            fromLabel = "Sukun / Langsep",
            toLabel = "Dinoyo",
            distanceKm = 5.4,
            durationMin = 18,
            startingPrice = 89_300L,
            recommendedFleet = FleetId.BLIND_VAN
        ),
        PopularRoute(
            id = "route-sawojajar-suhat",
            fromId = "sawojajar",
            toId = "suhat",
            fromLabel = "Sawojajar",
            toLabel = "Suhat",
            distanceKm = 7.2,
            durationMin = 24,
            startingPrice = 161_800L,
            recommendedFleet = FleetId.PICKUP_BAK
        )
    )

    val cargoVolumeItems = listOf(
        CargoVolumeItem("kardus_sedang", "Kardus Pakaian / Buku", "50 x 40 x 40 cm", 0.08, 12, FleetId.MOTOR_BOX, "Kardus Pakaian"),
        CargoVolumeItem("koper_besar", "Koper Besar / Ransel", "75 x 50 x 30 cm", 0.11, 18, FleetId.MOTOR_BOX, "Kardus Pakaian"),
        CargoVolumeItem("kasur_lipat", "Kasur Busa / Lipat Single", "190 x 90 x 15 cm", 0.26, 14, FleetId.BLIND_VAN, "Kasur"),
        CargoVolumeItem("meja_belajar", "Meja Belajar / Kerja", "120 x 60 x 75 cm", 0.54, 24, FleetId.BLIND_VAN, "Meja Kerja"),
        CargoVolumeItem("rak_buku", "Rak Buku / Plastik Susun", "80 x 40 x 130 cm", 0.42, 16, FleetId.BLIND_VAN, "Rak Buku"),
        CargoVolumeItem("springbed", "Kasur Springbed Queen", "200 x 160 x 28 cm", 0.90, 42, FleetId.PICKUP_BAK, "Kasur"),
        CargoVolumeItem("kulkas", "Kulkas 1-2 Pintu", "60 x 65 x 150 cm", 0.59, 48, FleetId.PICKUP_BAK, "Kulkas"),
        CargoVolumeItem("lemari", "Lemari Pakaian 2 Pintu", "100 x 55 x 180 cm", 0.99, 55, FleetId.PICKUP_BAK, "Lemari"),
        CargoVolumeItem("mesin_cuci", "Mesin Cuci Top/Front", "60 x 60 x 95 cm", 0.34, 38, FleetId.PICKUP_BAK, "Kulkas")
    )

    val cargoChipOptions = listOf(
        "Kasur", "Lemari", "Kulkas", "Kardus Pakaian",
        "Meja Kerja", "Rak Buku", "Dispenser & Galon", "Monitor / PC"
    )

    val aiRoomPresets = listOf(
        AIRoomPreset(
            id = "preset-kost-unmer",
            title = "Kamar Kost UNMER 3x3m (Dieng)",
            subtitle = "Kasur Lipat, Meja Belajar, 3x Kardus & Koper",
            recommendedFleet = FleetId.BLIND_VAN,
            totalVolumeM3 = 1.15,
            totalWeightKg = 88,
            aiSummary = "Terdeteksi 4 kelompok barang kost mahasiswa UNMER dengan total 1,15 m3 (88 kg). Blind Van paling pas & aman dari hujan area Dieng.",
            quantities = mapOf("kasur_lipat" to 1, "meja_belajar" to 1, "kardus_sedang" to 3, "koper_besar" to 1),
            cargoChips = listOf("Kasur", "Meja Kerja", "Kardus Pakaian"),
            detections = listOf(
                AIDetectedObject("d1", "Kasur Lipat Single", 98, "1x", 0.26, 14, 8f, 44f, 38f, 32f),
                AIDetectedObject("d2", "Meja Belajar Kayu", 95, "1x", 0.54, 24, 50f, 34f, 36f, 34f),
                AIDetectedObject("d3", "3x Kardus Pakaian", 92, "3x", 0.24, 32, 16f, 70f, 28f, 22f),
                AIDetectedObject("d4", "Koper Kabin 24\"", 94, "1x", 0.11, 18, 62f, 68f, 22f, 24f)
            )
        ),
        AIRoomPreset(
            id = "preset-kontrakan-bandulan",
            title = "Kontrakan 2 Kamar + Kulkas (Bandulan)",
            subtitle = "Springbed, Kulkas, Lemari 2 Pintu & Mesin Cuci",
            recommendedFleet = FleetId.PICKUP_BAK,
            totalVolumeM3 = 3.06,
            totalWeightKg = 207,
            aiSummary = "Terdeteksi perabot tinggi (Lemari 180 cm & Kulkas). Pickup Bak wajib dipakai agar muat berdiri aman menuju kost/kontrakan baru.",
            quantities = mapOf("springbed" to 1, "kulkas" to 1, "lemari" to 1, "mesin_cuci" to 1, "kardus_sedang" to 2),
            cargoChips = listOf("Kasur", "Lemari", "Kulkas", "Kardus Pakaian"),
            detections = listOf(
                AIDetectedObject("k1", "Lemari Pakaian 2 Pintu", 97, "1x", 0.99, 55, 6f, 18f, 24f, 62f),
                AIDetectedObject("k2", "Kulkas 2 Pintu", 96, "1x", 0.59, 48, 33f, 24f, 20f, 54f),
                AIDetectedObject("k3", "Kasur Springbed", 94, "1x", 0.90, 42, 56f, 46f, 36f, 32f),
                AIDetectedObject("k4", "Mesin Cuci", 91, "1x", 0.34, 38, 72f, 24f, 20f, 32f)
            )
        ),
        AIRoomPreset(
            id = "preset-paket-ringan",
            title = "Paket Ringan 2 Kardus + Kipas",
            subtitle = "Hanya barang kecil & tas kuliah UNMER",
            recommendedFleet = FleetId.MOTOR_BOX,
            totalVolumeM3 = 0.27,
            totalWeightKg = 34,
            aiSummary = "Total muatan hanya 0,27 m3 (34 kg). Hemat maksimal cukup pakai Motor Box / Kurir Reloka!",
            quantities = mapOf("kardus_sedang" to 2, "koper_besar" to 1),
            cargoChips = listOf("Kardus Pakaian"),
            detections = listOf(
                AIDetectedObject("m1", "2x Kardus Pakaian", 96, "2x", 0.16, 20, 18f, 42f, 30f, 36f),
                AIDetectedObject("m2", "Tas Ransel & Koper", 93, "1x", 0.11, 14, 54f, 40f, 28f, 38f)
            )
        )
    )

    val defaultDriver = DriverProfile(
        name = "Budi Santoso",
        plate = "N 8492 AB",
        vehicle = "Daihatsu Gran Max Blind Van",
        rating = 4.9,
        tripsCount = 412,
        phone = "0812-3345-8890"
    )

    val initialUserProfile = UserProfile(
        name = "Raka Pratama",
        email = "raka.pratama@unmer.ac.id",
        phone = "0857-9012-3488",
        campusOrJob = "Universitas Merdeka Malang (UNMER)",
        nimOrId = "22041000142",
        ktmVerified = true
    )

    fun createInitialOrders(): List<OrderRecord> {
        val unmer = malangLocations[0]
        val sumbersari = malangLocations[1]
        val suhat = malangLocations[2]
        val dinoyo = malangLocations[3]
        val sukun = malangLocations[5]
        return listOf(
            OrderRecord(
                id = "RLK-9024",
                createdAt = "Hari ini, 09:40 WIB",
                serviceId = ServiceId.KOST,
                fleetId = FleetId.BLIND_VAN,
                pickup = unmer,
                dropoff = suhat,
                pickupFloor = FloorOption.LANTAI_2,
                dropoffFloor = FloorOption.LANTAI_1,
                distanceKm = 5.2,
                durationMin = 17,
                helpersCount = 1,
                packingBundle = true,
                insurance = true,
                cargoItems = listOf("Kasur", "Kardus Pakaian", "Meja Kerja"),
                cargoPhotoAttached = true,
                driverNotes = "Kost sebelah gerbang utama Unmer Dieng, gang masuk muat Blind Van.",
                voucherCode = "UNMERHEMAT",
                discountAmount = 20_000L,
                paymentMethod = PaymentMethodId.RELOKAPAY,
                baseFare = 65_000L,
                distanceFare = 23_400L,
                addonsFare = 65_000L,
                totalPrice = 133_400L,
                status = OrderStatus.PICKUP,
                driver = defaultDriver,
                escrowProtected = true,
                escrowStatus = EscrowStatus.LOCKED,
                escrowTxHash = "0x8f4c91b7d302a81e54c9e0b211a738c6d1a492eA",
                escrowContractAddress = ESCROW_CONTRACT_ADDRESS,
                escrowNetwork = BlockchainNetwork.POLYGON_POS,
                escrowBlockNumber = 64819512L,
                escrowLockedAt = "Hari ini, 09:41 WIB",
                manifestHash = "0x4d9a72f1c83091be60a224d8e1c71B",
                manifestTimestamp = "09:42 WIB",
                manifestChecklist = listOf(
                    ManifestChecklistItem("Kasur Lipat", "Baik & Utuh", true),
                    ManifestChecklistItem("3x Kardus Pakaian", "Baik & Utuh", true),
                    ManifestChecklistItem("Meja Belajar", "Baik & Utuh", true)
                ),
                rlkEarned = 35
            ),
            OrderRecord(
                id = "RLK-8812",
                createdAt = "18 Feb 2026, 14:10 WIB",
                serviceId = ServiceId.KOST,
                fleetId = FleetId.BLIND_VAN,
                pickup = sukun,
                dropoff = dinoyo,
                pickupFloor = FloorOption.LANTAI_1,
                dropoffFloor = FloorOption.LANTAI_2,
                distanceKm = 5.4,
                durationMin = 18,
                helpersCount = 0,
                packingBundle = false,
                insurance = true,
                cargoItems = listOf("Kasur", "Kardus Pakaian"),
                cargoPhotoAttached = true,
                driverNotes = "Titip di pos satpam kalau belum sampai.",
                voucherCode = "MABAMALANG",
                discountAmount = 15_000L,
                paymentMethod = PaymentMethodId.QRIS,
                baseFare = 65_000L,
                distanceFare = 24_300L,
                addonsFare = 5_000L,
                totalPrice = 79_300L,
                status = OrderStatus.COMPLETED,
                driver = defaultDriver,
                rating = 5,
                tipAmount = 10_000L,
                reviewTags = listOf("Tepat Waktu", "Barang Aman", "Ramah"),
                escrowProtected = true,
                escrowStatus = EscrowStatus.RELEASED,
                escrowTxHash = "0x3a9e50c2b7148f19d2e6c0198b447f20e19c77B2",
                escrowContractAddress = ESCROW_CONTRACT_ADDRESS,
                escrowNetwork = BlockchainNetwork.BASE_L2,
                escrowBlockNumber = 64790124L,
                escrowLockedAt = "18 Feb, 14:11 WIB",
                escrowReleasedAt = "18 Feb, 15:02 WIB",
                rlkEarned = 25
            ),
            OrderRecord(
                id = "RLK-9105",
                createdAt = "Besok, 09:00 WIB",
                scheduledFor = "Besok · 09:00 WIB",
                serviceId = ServiceId.APARTEMEN,
                fleetId = FleetId.PICKUP_BAK,
                pickup = unmer,
                dropoff = sumbersari,
                pickupFloor = FloorOption.LANTAI_2,
                dropoffFloor = FloorOption.LANTAI_1,
                distanceKm = 2.8,
                durationMin = 10,
                helpersCount = 1,
                packingBundle = true,
                insurance = true,
                cargoItems = listOf("Lemari", "Kulkas", "Meja Kerja"),
                cargoPhotoAttached = true,
                driverNotes = "Jemput dari Kost Putri Dieng dekat Unmer menuju Sumbersari.",
                discountAmount = 0L,
                paymentMethod = PaymentMethodId.RELOKAPAY,
                baseFare = 115_000L,
                distanceFare = 18_200L,
                addonsFare = 65_000L,
                totalPrice = 198_200L,
                status = OrderStatus.SCHEDULED,
                driver = DriverProfile("Agus Wijaya", "N 9120 AD", "Suzuki Carry Pickup Bak", 4.8, 289, "0813-5521-4402"),
                escrowProtected = true,
                escrowStatus = EscrowStatus.LOCKED,
                escrowTxHash = "0x7c1b84d5e2903a7c82d1f442a01b9e85f22d64C9",
                escrowContractAddress = ESCROW_CONTRACT_ADDRESS,
                escrowNetwork = BlockchainNetwork.POLYGON_POS,
                rlkEarned = 40
            )
        )
    }

    fun createInitialChats(): List<ChatThread> = listOf(
        ChatThread(
            id = "thread-budi",
            name = "Budi Santoso",
            role = "Mitra Driver · Blind Van",
            plate = "N 8492 AB",
            online = true,
            unread = 1,
            messages = listOf(
                ChatMessage("m1", ChatSender.SYSTEM, "Pesanan #RLK-9024 dikonfirmasi · Mitra Budi sedang menuju Unmer Dieng.", "09:41"),
                ChatMessage("m2", ChatSender.DRIVER, "Halo Mas Raka, saya sudah dekat Bundaran Unmer Jl. Terusan Dieng ya. 4 menit lagi sampai!", "09:44")
            )
        ),
        ChatThread(
            id = "thread-cs",
            name = "RelokaCare Malang",
            role = "Layanan Bantuan 24/7",
            online = true,
            unread = 0,
            messages = listOf(
                ChatMessage("cs1", ChatSender.DRIVER, "Halo Sobat UNMER & Malang! Ada yang bisa RelokaCare bantu terkait pindahan kost atau klaim asuransi?", "Kemarin")
            )
        )
    )

    fun createInitialWalletTxs(): List<WalletTransaction> = listOf(
        WalletTransaction("wt1", "Isi Saldo via BCA VA", "20 Feb 2026, 18:10", 200_000L, WalletTxType.TOPUP),
        WalletTransaction("wt2", "Cashback Promo UNMERHEMAT", "18 Feb 2026, 15:05", 20_000L, WalletTxType.CASHBACK),
        WalletTransaction("wt3", "Pembayaran #RLK-8812", "18 Feb 2026, 14:12", -79_300L, WalletTxType.PAYMENT)
    )

    fun createInitialNotifications(): List<NotificationItem> = listOf(
        NotificationItem("n1", "Prioritas Mahasiswa UNMER Aktif!", "Nikmati potongan Rp 20.000 & jemput kilat area Dieng/Bandulan pakai kode UNMERHEMAT.", "5 mnt lalu", true),
        NotificationItem("n2", "Mitra Budi Sedang Menuju Lokasi", "Driver Budi (N 8492 AB) dalam perjalanan menuju Jl. Terusan Dieng Unmer.", "12 mnt lalu", true),
        NotificationItem("n3", "RelokaChain Escrow Aktif", "Dana transaksi #RLK-9024 aman terkunci di Smart Contract Polygon PoS.", "1 jam lalu", false)
    )

    fun createInitialAddresses(): List<SavedAddress> = listOf(
        SavedAddress("addr-1", "Kost Putra Unmer (Dieng)", "unmer", "Jl. Terusan Dieng No. 62, Pisang Candi", FloorOption.LANTAI_2),
        SavedAddress("addr-2", "Kost Baru Suhat", "suhat", "Jl. Soekarno-Hatta Kav. 42", FloorOption.LANTAI_1),
        SavedAddress("addr-3", "Sekretariat Himapro Unmer", "sukun", "Jl. Raya Langsep No. 28, Sukun", FloorOption.LANTAI_1)
    )

    fun formatRupiah(amount: Long): String {
        val formatter = NumberFormat.getNumberInstance(Locale("id", "ID"))
        val absVal = abs(amount)
        val formatted = formatter.format(absVal)
        return if (amount < 0) "-Rp $formatted" else "Rp $formatted"
    }

    fun calculateRouteMetrics(pickup: MalangLocation, dropoff: MalangLocation): Pair<Double, Int> {
        if (pickup.id == dropoff.id) return Pair(1.8, 8)
        val dx = (pickup.mapX - dropoff.mapX) * 14.0
        val dy = (pickup.mapY - dropoff.mapY) * 10.0
        val raw = hypot(dx, dy)
        val km = (((max(2.1, raw * 1.15)) * 10.0).roundToInt()) / 10.0
        val mins = max(8, (km * 3.1 + 3).roundToInt())
        return Pair(km, mins)
    }

    fun calculateVolumeRecommendation(quantities: Map<String, Int>): VolumeRecommendation {
        var totalVolume = 0.0
        var totalWeight = 0
        var totalItems = 0
        var hasHeavyOrTall = false
        val chips = linkedSetOf<String>()

        cargoVolumeItems.forEach { item ->
            val qty = quantities[item.id] ?: 0
            if (qty > 0) {
                totalVolume += item.volumeM3 * qty
                totalWeight += item.weightKg * qty
                totalItems += qty
                if (item.minFleet == FleetId.PICKUP_BAK || item.minFleet == FleetId.TRUK_ENGKEL) {
                    hasHeavyOrTall = true
                }
                item.cargoChipName?.let { chips.add(it) }
            }
        }

        val roundedVol = (totalVolume * 100.0).roundToInt() / 100.0
        val fleetId: FleetId
        val capM3: Double
        val capKg: Int
        val reason: String

        when {
            totalItems == 0 -> {
                fleetId = FleetId.MOTOR_BOX
                capM3 = 0.25
                capKg = 50
                reason = "Pilih barangmu untuk rekomendasi armada otomatis."
            }
            roundedVol <= 0.25 && totalWeight <= 50 && !hasHeavyOrTall -> {
                fleetId = FleetId.MOTOR_BOX
                capM3 = 0.25
                capKg = 50
                reason = "Barang ringan & ringkas ($roundedVol m3). Motor Box paling hemat!"
            }
            roundedVol <= 3.4 && totalWeight <= 500 && !hasHeavyOrTall -> {
                fleetId = FleetId.BLIND_VAN
                capM3 = 3.4
                capKg = 500
                reason = "Total $roundedVol m3 ($totalWeight kg) pas di Blind Van — tertutup aman dari hujan Malang."
            }
            roundedVol <= 5.4 && totalWeight <= 1000 -> {
                fleetId = FleetId.PICKUP_BAK
                capM3 = 5.4
                capKg = 1000
                reason = if (hasHeavyOrTall) {
                    "Ada perabot tinggi/berat ($roundedVol m3). Pickup Bak direkomendasikan agar muat tegak."
                } else {
                    "Volume $roundedVol m3 cukup besar. Pickup Bak memberikan ruang ekstra."
                }
            }
            else -> {
                fleetId = FleetId.TRUK_ENGKEL
                capM3 = 9.0
                capKg = 2000
                reason = "Muatan penuh ($roundedVol m3 / $totalWeight kg). Gunakan Truk Engkel (CDE) sekali angkut."
            }
        }

        val fillPct = if (totalItems == 0) 0 else minOf(100, ((roundedVol / capM3) * 100.0).roundToInt())
        return VolumeRecommendation(
            fleetId = fleetId,
            totalVolumeM3 = roundedVol,
            totalWeightKg = totalWeight,
            totalItems = totalItems,
            capacityM3 = capM3,
            capacityKg = capKg,
            fillPercent = fillPct,
            reason = reason,
            selectedChipNames = chips.toList()
        )
    }

    fun generateRouteInsight(
        pickup: MalangLocation,
        dropoff: MalangLocation,
        distanceKm: Double,
        durationMin: Int
    ): AIRouteInsight {
        val isSuhatOrDinoyo = pickup.id in listOf("suhat", "dinoyo", "tlogomas") || dropoff.id in listOf("suhat", "dinoyo", "tlogomas")
        val isUnmerArea = pickup.id in listOf("unmer", "sukun") || dropoff.id in listOf("unmer", "sukun")

        return when {
            isUnmerArea && isSuhatOrDinoyo -> AIRouteInsight(
                headline = "Prediksi AI: Jalur Unmer Dieng → Lowokwaru lancar di pagi hari ($durationMin mnt), padat pukul 16.00 WIB & potensi gerimis sore.",
                trafficNote = "Simpang Jalan Veteran & Suhat padat di jam pulang kuliah (15.30 - 18.00 WIB).",
                weatherNote = "Malang Raya berawan · potensi hujan ringan sore hari.",
                recommendedFleet = FleetId.BLIND_VAN,
                recommendedSchedule = "Besok · 09:00 WIB",
                riskLevel = "Sedang"
            )
            isUnmerArea -> AIRouteInsight(
                headline = "Prediksi AI: Area Kampus Unmer Bandulan/Dieng sangat lancar ($distanceKm km). Armada Blind Van terdekat siap jemput < 8 mnt.",
                trafficNote = "Akses Jl. Terusan Dieng & Langsep relatif lengang.",
                weatherNote = "Cuaca sejuk berawan · tetap aman gunakan armada tertutup.",
                recommendedFleet = FleetId.BLIND_VAN,
                recommendedSchedule = "Hari Ini · 10:00 WIB",
                riskLevel = "Rendah"
            )
            else -> AIRouteInsight(
                headline = "Prediksi AI: Rute $distanceKm km di Malang Raya disarankan berangkat pukul 09.00-11.00 WIB agar bebas macet & hujan sore.",
                trafficNote = "Kepadatan sedang di koridor utama Malang pada sore hari.",
                weatherNote = "Potensi gerimis sore khas Kota Malang.",
                recommendedFleet = FleetId.BLIND_VAN,
                recommendedSchedule = "Besok · 09:00 WIB",
                riskLevel = "Sedang"
            )
        }
    }

    fun generateTxHash(seed: String): String {
        val hex = seed.hashCode().toUInt().toString(16).padStart(8, 'a')
        return "0x8f4c${hex}d302a81e54c9e0b211a738c6d1a492eA".take(42)
    }

    fun generateManifestHash(seed: String): String {
        val hex = (seed + "manifest").hashCode().toUInt().toString(16).padStart(8, '4')
        return "0x4d9a${hex}c83091be60a224d8e1c71B".take(34)
    }

    fun truncateHash(hash: String): String {
        if (hash.length <= 12) return hash
        return "${hash.take(6)}...${hash.takeLast(4)}"
    }
}
