package id.reloka.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.reloka.app.data.RelokaRepository
import id.reloka.app.model.EscrowStatus
import id.reloka.app.model.ManifestChecklistItem
import id.reloka.app.model.OrderRecord
import id.reloka.app.model.OrderStatus

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LiveTrackingScreen(
    order: OrderRecord,
    onUpdateStatus: (String, OrderStatus) -> Unit,
    onCompleteWithReview: (String, Int, Long) -> Unit,
    onSaveManifest: (String, List<ManifestChecklistItem>) -> Unit = { _, _ -> },
    onOpenChatWithDriver: () -> Unit,
    onClose: () -> Unit
) {
    var showRatingDialog by remember { mutableStateOf(false) }
    var showProofDialog by remember { mutableStateOf(false) }
    var showManifestDialog by remember { mutableStateOf(false) }
    var selectedRating by remember { mutableIntStateOf(5) }
    var selectedTip by remember { mutableLongStateOf(10_000L) }

    val steps = listOf(
        OrderStatus.PICKUP,
        OrderStatus.LOADING,
        OrderStatus.TRANSIT,
        OrderStatus.COMPLETED
    )

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("Lacak Pesanan #${order.id}", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                        Text(order.status.label, fontSize = 11.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onClose) {
                        Icon(Icons.Default.Close, contentDescription = "Tutup")
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (order.status == OrderStatus.SEARCHING) {
                item {
                    Surface(color = MaterialTheme.colorScheme.primaryContainer, shape = RoundedCornerShape(18.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            CircularProgressIndicator()
                            Text("Mencari Mitra Driver RELOKA terdekat di Malang...", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        }
                    }
                }
            }

            // Driver Card
            item {
                Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 2.dp, modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(48.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.primaryContainer),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.LocalShipping, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(order.driver.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                                Text("${order.driver.plate} · ${order.driver.vehicle}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text("★ ${order.driver.rating} (${order.driver.tripsCount} pindahan)", fontSize = 11.sp, color = Color(0xFFD97706), fontWeight = FontWeight.Bold)
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(
                                onClick = onOpenChatWithDriver,
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(Icons.AutoMirrored.Filled.Chat, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Chat Driver", fontSize = 12.sp)
                            }
                            OutlinedButton(
                                onClick = { },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(Icons.Default.Phone, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Telepon", fontSize = 12.sp)
                            }
                        }
                    }
                }
            }

            // Live Stepper
            item {
                Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Status Pengiriman Langsung", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        steps.forEach { st ->
                            val reached = steps.indexOf(order.status) >= steps.indexOf(st)
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Icon(
                                    imageVector = if (reached) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
                                    contentDescription = null,
                                    tint = if (reached) Color(0xFF059669) else Color.Gray,
                                    modifier = Modifier.size(20.dp)
                                )
                                Text(
                                    text = st.label,
                                    fontWeight = if (reached) FontWeight.Bold else FontWeight.Normal,
                                    fontSize = 13.sp
                                )
                            }
                        }

                        val nextStep = when (order.status) {
                            OrderStatus.PICKUP -> OrderStatus.LOADING
                            OrderStatus.LOADING -> OrderStatus.TRANSIT
                            OrderStatus.TRANSIT -> OrderStatus.COMPLETED
                            else -> null
                        }
                        if (nextStep != null) {
                            OutlinedButton(
                                onClick = {
                                    if (nextStep == OrderStatus.COMPLETED) showRatingDialog = true
                                    else onUpdateStatus(order.id, nextStep)
                                },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text(
                                    if (nextStep == OrderStatus.COMPLETED) "Konfirmasi Barang Tiba & Cairkan Escrow"
                                    else "Simulasikan Tahap: ${nextStep.label}"
                                )
                            }
                        }
                    }
                }
            }

            // RelokaChain Escrow & Digital Manifest
            item {
                Surface(color = Color(0xFFECFDF5), shape = RoundedCornerShape(18.dp), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("RelokaChain · ${order.escrowNetwork.label}", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF047857))
                        Text(
                            text = if (order.escrowStatus == EscrowStatus.RELEASED) "Dana Cair ke Mitra (RELEASED)" else "Dana Terkunci Aman (LOCKED)",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 14.sp,
                            color = Color(0xFF065F46)
                        )
                        Text(
                            text = "Tx Hash: ${RelokaRepository.truncateHash(order.escrowTxHash)}",
                            fontSize = 11.sp,
                            color = Color(0xFF064E3B)
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(
                                onClick = { showProofDialog = true },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669))
                            ) {
                                Text("Bukti On-Chain", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                            OutlinedButton(
                                onClick = { showManifestDialog = true },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Berita Acara", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showRatingDialog) {
        AlertDialog(
            onDismissRequest = { showRatingDialog = false },
            title = { Text("Konfirmasi & Beri Rating Mitra", fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Dengan konfirmasi ini, dana Smart Contract Escrow otomatis cair ke Mitra Driver.", fontSize = 12.sp)
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        (1..5).forEach { star ->
                            IconButton(onClick = { selectedRating = star }) {
                                Icon(
                                    Icons.Default.Star,
                                    contentDescription = "$star Bintang",
                                    tint = if (star <= selectedRating) Color(0xFFF59E0B) else Color.Gray
                                )
                            }
                        }
                    }
                    Text("Tip Apresiasi untuk Driver:", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(0L, 5_000L, 10_000L, 20_000L).forEach { tip ->
                            FilterChip(
                                selected = selectedTip == tip,
                                onClick = { selectedTip = tip },
                                label = { Text(if (tip == 0L) "Tanpa Tip" else RelokaRepository.formatRupiah(tip), fontSize = 10.sp) }
                            )
                        }
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    showRatingDialog = false
                    onCompleteWithReview(order.id, selectedRating, selectedTip)
                }) {
                    Text("Konfirmasi & Cairkan")
                }
            }
        )
    }

    if (showProofDialog) {
        OnChainProofDialog(order = order, onDismiss = { showProofDialog = false })
    }

    if (showManifestDialog) {
        OnChainManifestDialog(
            order = order,
            onSaveManifest = { checklist ->
                onSaveManifest(order.id, checklist)
                showManifestDialog = false
            },
            onDismiss = { showManifestDialog = false }
        )
    }
}
