package id.reloka.app.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.reloka.app.data.RelokaRepository
import id.reloka.app.model.*
import kotlin.math.min
import kotlin.math.roundToLong

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun BookingFlowSheet(
    state: RelokaUiState,
    onOpenVolumeCalculator: () -> Unit,
    onOpenAIScanner: () -> Unit = {},
    onConfirmOrder: (BookingConfirmPayload) -> Unit,
    onClose: () -> Unit
) {
    val prefill = state.bookingPrefill
    val selectedService = RelokaRepository.services.find { it.id == prefill.serviceId }
        ?: RelokaRepository.services.first()

    var step by remember { mutableIntStateOf(1) }
    var pickup by remember {
        mutableStateOf(
            RelokaRepository.malangLocations.find { it.id == prefill.pickupId }
                ?: RelokaRepository.malangLocations.first()
        )
    }
    var dropoff by remember {
        mutableStateOf(
            RelokaRepository.malangLocations.find { it.id == prefill.dropoffId }
                ?: RelokaRepository.malangLocations[2]
        )
    }
    var pickupFloor by remember { mutableStateOf(FloorOption.LANTAI_1) }
    var dropoffFloor by remember { mutableStateOf(FloorOption.LANTAI_1) }
    var selectedFleetId by remember { mutableStateOf(prefill.fleetId ?: selectedService.defaultFleet) }
    var helpersCount by remember { mutableIntStateOf(selectedService.defaultHelpers) }
    var packingBundle by remember { mutableStateOf(selectedService.defaultPacking) }
    var insurance by remember { mutableStateOf(true) }
    var cargoItems by remember {
        mutableStateOf(prefill.cargoChips?.ifEmpty { listOf("Kasur", "Kardus Pakaian") } ?: listOf("Kasur", "Kardus Pakaian"))
    }
    var photoAttached by remember { mutableStateOf(false) }
    var driverNotes by remember { mutableStateOf("") }
    var voucherInput by remember { mutableStateOf(prefill.voucherCode ?: "UNMERHEMAT") }
    var appliedVoucher by remember {
        mutableStateOf(RelokaRepository.vouchers.find { it.code.equals(prefill.voucherCode ?: "UNMERHEMAT", ignoreCase = true) })
    }
    var paymentMethod by remember { mutableStateOf(PaymentMethodId.RELOKAPAY) }
    var escrowProtected by remember { mutableStateOf(true) }
    var escrowNetwork by remember { mutableStateOf(BlockchainNetwork.POLYGON_POS) }

    val (distanceKm, durationMin) = remember(pickup, dropoff) {
        RelokaRepository.calculateRouteMetrics(pickup, dropoff)
    }
    val routeInsight = remember(pickup, dropoff, distanceKm, durationMin) {
        RelokaRepository.generateRouteInsight(pickup, dropoff, distanceKm, durationMin)
    }
    val selectedFleet = RelokaRepository.fleets.find { it.id == selectedFleetId } ?: RelokaRepository.fleets[1]

    val baseFare = selectedFleet.basePrice
    val distanceFare = (distanceKm * selectedFleet.perKmRate).roundToLong()
    val addonsFare = (helpersCount * 35_000L) + (if (packingBundle) 25_000L else 0L) + (if (insurance) 5_000L else 0L)
    val subtotal = baseFare + distanceFare + addonsFare
    val discountAmount = appliedVoucher?.let { v ->
        if (subtotal < v.minOrder) 0L
        else if (v.isPercent) min(v.maxDiscount ?: Long.MAX_VALUE, (subtotal * v.amount) / 100L)
        else v.amount
    } ?: 0L
    val totalPrice = (subtotal - discountAmount).coerceAtLeast(15_000L)

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("Pesan RELOKA · Langkah $step/4", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                        Text(selectedService.title, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = { if (step > 1) step-- else onClose() }) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali")
                    }
                }
            )
        },
        bottomBar = {
            Surface(tonalElevation = 8.dp, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Estimasi Total", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                text = RelokaRepository.formatRupiah(totalPrice),
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        Button(
                            onClick = {
                                if (step < 4) {
                                    step++
                                } else {
                                    onConfirmOrder(
                                        BookingConfirmPayload(
                                            serviceId = selectedService.id,
                                            fleetId = selectedFleetId,
                                            pickup = pickup,
                                            dropoff = dropoff,
                                            pickupFloor = pickupFloor,
                                            dropoffFloor = dropoffFloor,
                                            distanceKm = distanceKm,
                                            durationMin = durationMin,
                                            helpersCount = helpersCount,
                                            packingBundle = packingBundle,
                                            insurance = insurance,
                                            cargoItems = cargoItems,
                                            cargoPhotoAttached = photoAttached,
                                            driverNotes = driverNotes.ifBlank { "Titik jemput sesuai pin aplikasi." },
                                            voucherCode = appliedVoucher?.code,
                                            discountAmount = discountAmount,
                                            paymentMethod = paymentMethod,
                                            baseFare = baseFare,
                                            distanceFare = distanceFare,
                                            addonsFare = addonsFare,
                                            totalPrice = totalPrice,
                                            escrowProtected = escrowProtected,
                                            escrowNetwork = escrowNetwork
                                        )
                                    )
                                }
                            },
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.height(48.dp)
                        ) {
                            Text(
                                text = if (step < 4) "Lanjut" else "Pesan Reloka Sekarang",
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (step) {
                1 -> {
                    item {
                        // Simulated Malang Map Route Preview
                        Surface(
                            color = Color(0xFFE0F2FE),
                            shape = RoundedCornerShape(18.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(150.dp)
                        ) {
                            Box(modifier = Modifier.fillMaxSize()) {
                                Canvas(modifier = Modifier.fillMaxSize()) {
                                    val start = Offset(pickup.mapX * size.width, pickup.mapY * size.height)
                                    val end = Offset(dropoff.mapX * size.width, dropoff.mapY * size.height)
                                    drawLine(
                                        color = Color(0xFF2563EB),
                                        start = start,
                                        end = end,
                                        strokeWidth = 8f,
                                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(18f, 10f))
                                    )
                                    drawCircle(color = Color(0xFF2563EB), radius = 14f, center = start)
                                    drawCircle(color = Color(0xFFF59E0B), radius = 14f, center = end)
                                }
                                Surface(
                                    color = Color(0xFF0F172A).copy(alpha = 0.85f),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .align(Alignment.BottomStart)
                                        .padding(10.dp)
                                ) {
                                    Text(
                                        text = "Peta Malang · $distanceKm km (~$durationMin mnt)",
                                        color = Color.White,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                    )
                                }
                            }
                        }
                    }

                    // RelokaAI Route & Weather Insight Pill
                    item {
                        Surface(
                            color = MaterialTheme.colorScheme.primaryContainer,
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(routeInsight.headline, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    Text("Cuaca: ${routeInsight.weatherNote}", fontSize = 10.sp)
                                }
                            }
                        }
                    }

                    item {
                        Text("Lokasi Jemput (Prioritas UNMER & Malang)", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            RelokaRepository.malangLocations.forEach { loc ->
                                val selected = loc.id == pickup.id
                                Surface(
                                    color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { pickup = loc }
                                ) {
                                    Row(
                                        modifier = Modifier.padding(10.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(loc.name, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                            Text(loc.address, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                        if (loc.isPriorityUnmer) {
                                            Surface(color = Color(0xFFFEF3C7), shape = RoundedCornerShape(50)) {
                                                Text(
                                                    "UNMER",
                                                    color = Color(0xFF92400E),
                                                    fontSize = 9.sp,
                                                    fontWeight = FontWeight.ExtraBold,
                                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text("Lokasi Tujuan Pindahan", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            RelokaRepository.malangLocations.forEach { loc ->
                                val selected = loc.id == dropoff.id
                                Surface(
                                    color = if (selected) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surface,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { dropoff = loc }
                                ) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text(loc.name, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        Text(loc.area, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text("Akses Lantai / Tangga Jemput", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            FloorOption.entries.forEach { fl ->
                                FilterChip(
                                    selected = pickupFloor == fl,
                                    onClick = { pickupFloor = fl },
                                    label = { Text(fl.label, fontSize = 11.sp) }
                                )
                            }
                        }
                    }
                }

                2 -> {
                    item {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            OutlinedButton(
                                onClick = onOpenVolumeCalculator,
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Kalkulator m3", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                            Button(
                                onClick = onOpenAIScanner,
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Scan AI Kamar", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            RelokaRepository.fleets.forEach { fleet ->
                                val selected = fleet.id == selectedFleetId
                                val estPrice = fleet.basePrice + (distanceKm * fleet.perKmRate).roundToLong()
                                Surface(
                                    color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
                                    shape = RoundedCornerShape(16.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .border(
                                            width = if (selected) 2.dp else 1.dp,
                                            color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                            shape = RoundedCornerShape(16.dp)
                                        )
                                        .clickable { selectedFleetId = fleet.id }
                                ) {
                                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(fleet.name, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                            Text(
                                                RelokaRepository.formatRupiah(estPrice),
                                                fontWeight = FontWeight.ExtraBold,
                                                color = MaterialTheme.colorScheme.primary
                                            )
                                        }
                                        Text("${fleet.maxWeight} · ${fleet.dimensions} · ETA ${fleet.etaMinutes} mnt", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                                        Text(fleet.description, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                            }
                        }
                    }
                }

                3 -> {
                    item {
                        Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text("Tenaga Angkut (Helper)", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text("+Rp 35.000 / orang", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedIconButton(onClick = { if (helpersCount > 0) helpersCount-- }, modifier = Modifier.size(32.dp)) {
                                            Icon(Icons.Default.Remove, contentDescription = null, modifier = Modifier.size(16.dp))
                                        }
                                        Text("$helpersCount", fontWeight = FontWeight.ExtraBold)
                                        OutlinedIconButton(onClick = { if (helpersCount < 4) helpersCount++ }, modifier = Modifier.size(32.dp)) {
                                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                        }
                                    }
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text("Paket Kardus & Bubble Wrap", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text("+Rp 25.000 · 5 Kardus + Lakban", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                    Switch(checked = packingBundle, onCheckedChange = { packingBundle = it })
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text("Asuransi Perlindungan Barang", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text("+Rp 5.000 · Proteksi hingga Rp 10jt", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                    Switch(checked = insurance, onCheckedChange = { insurance = it })
                                }
                            }
                        }
                    }

                    item {
                        Text("Daftar Barang Utama", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            RelokaRepository.cargoChipOptions.forEach { chip ->
                                val active = chip in cargoItems
                                FilterChip(
                                    selected = active,
                                    onClick = {
                                        cargoItems = if (active) cargoItems - chip else cargoItems + chip
                                    },
                                    label = { Text(chip, fontSize = 11.sp) }
                                )
                            }
                        }
                    }

                    item {
                        OutlinedButton(
                            onClick = { photoAttached = !photoAttached },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.PhotoCamera, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(if (photoAttached) "Foto Barang Terlampir ✓" else "Lampirkan Foto Barang (Opsional)")
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        OutlinedTextField(
                            value = driverNotes,
                            onValueChange = { driverNotes = it },
                            label = { Text("Catatan untuk Mitra Driver") },
                            placeholder = { Text("Contoh: Kost gerbang biru dekat Unmer Dieng...") },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp)
                        )
                    }
                }

                4 -> {
                    item {
                        Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Kode Promo / Voucher", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    OutlinedTextField(
                                        value = voucherInput,
                                        onValueChange = { voucherInput = it.uppercase() },
                                        placeholder = { Text("UNMERHEMAT / MABAMALANG") },
                                        modifier = Modifier.weight(1f),
                                        singleLine = true
                                    )
                                    Button(
                                        onClick = {
                                            appliedVoucher = RelokaRepository.vouchers.find {
                                                it.code.equals(voucherInput.trim(), ignoreCase = true)
                                            }
                                        },
                                        shape = RoundedCornerShape(12.dp)
                                    ) {
                                        Text("Pakai")
                                    }
                                }
                                if (appliedVoucher != null) {
                                    Text(
                                        "Voucher ${appliedVoucher!!.code} aktif: hemat ${RelokaRepository.formatRupiah(discountAmount)}",
                                        color = Color(0xFF059669),
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }

                    // RelokaChain Escrow Protection
                    item {
                        Surface(
                            color = Color(0xFFECFDF5),
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text("Proteksi Smart Contract Escrow", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color(0xFF065F46))
                                        Text("Secured by Blockchain · RelokaChain", fontSize = 10.sp, color = Color(0xFF047857), fontWeight = FontWeight.Bold)
                                    }
                                    Switch(checked = escrowProtected, onCheckedChange = { escrowProtected = it })
                                }
                                Text(
                                    "Dana ${RelokaRepository.formatRupiah(totalPrice)} dikunci di Smart Contract dan otomatis cair ke Mitra Driver HANYA setelah barang dikonfirmasi tiba dengan aman.",
                                    fontSize = 11.sp,
                                    color = Color(0xFF064E3B)
                                )
                                if (escrowProtected) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        BlockchainNetwork.entries.forEach { net ->
                                            FilterChip(
                                                selected = escrowNetwork == net,
                                                onClick = { escrowNetwork = net },
                                                label = { Text(net.label, fontSize = 11.sp) }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text("Metode Pembayaran", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            PaymentMethodId.entries.forEach { pm ->
                                val selected = paymentMethod == pm
                                Surface(
                                    color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { paymentMethod = pm }
                                ) {
                                    Row(
                                        modifier = Modifier.padding(12.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(pm.label, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                            Text(pm.subtitle, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                        RadioButton(selected = selected, onClick = { paymentMethod = pm })
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("Rincian Biaya", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                PriceRow("Tarif Dasar (${selectedFleet.shortName})", RelokaRepository.formatRupiah(baseFare))
                                PriceRow("Ongkos Jarak ($distanceKm km)", RelokaRepository.formatRupiah(distanceFare))
                                PriceRow("Add-on (Helper/Packing/Asuransi)", RelokaRepository.formatRupiah(addonsFare))
                                if (discountAmount > 0L) {
                                    PriceRow("Diskon Promo (${appliedVoucher?.code})", "-${RelokaRepository.formatRupiah(discountAmount)}")
                                }
                                HorizontalDivider()
                                PriceRow("Total Pembayaran", RelokaRepository.formatRupiah(totalPrice), bold = true)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PriceRow(label: String, value: String, bold: Boolean = false) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, fontSize = 12.sp, fontWeight = if (bold) FontWeight.ExtraBold else FontWeight.Normal)
        Text(value, fontSize = 12.sp, fontWeight = if (bold) FontWeight.ExtraBold else FontWeight.Bold)
    }
}
