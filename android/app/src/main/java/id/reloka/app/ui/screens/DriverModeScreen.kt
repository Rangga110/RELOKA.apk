package id.reloka.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.reloka.app.data.RelokaRepository
import id.reloka.app.model.*

@Composable
fun DriverModeScreen(
    state: RelokaUiState,
    activeOrder: OrderRecord?,
    onToggleOnline: (Boolean) -> Unit,
    onToggleDarkMode: () -> Unit,
    onAcceptSampleOrder: () -> Unit,
    onUpdateOrderStatus: (String, OrderStatus) -> Unit,
    onWithdrawEarnings: (Long, String) -> Unit,
    onSendDriverMessage: (String) -> Unit,
    onUpdateDriverProfile: (DriverProfile) -> Unit,
    onSwitchToUserMode: () -> Unit
) {
    var showEditDriverDialog by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp, 16.dp, 16.dp, 96.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Surface(color = Color(0xFF0F172A), shape = RoundedCornerShape(20.dp), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("MODE MITRA DRIVER RELOKA", color = Color(0xFFFBBF24), fontSize = 10.sp, fontWeight = FontWeight.ExtraBold)
                            Text(state.driverProfile.name, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                            Text("${state.driverProfile.plate} · ${state.driverProfile.vehicle}", color = Color(0xFFCBD5E1), fontSize = 12.sp)
                        }
                        Row {
                            IconButton(onClick = onToggleDarkMode) {
                                Icon(
                                    if (state.isDarkMode) Icons.Default.LightMode else Icons.Default.DarkMode,
                                    contentDescription = "Tema",
                                    tint = Color.White
                                )
                            }
                            Switch(checked = state.driverOnline, onCheckedChange = onToggleOnline)
                        }
                    }
                }
            }
        }

        when (state.activeDriverTab) {
            DriverTab.JOBS -> {
                if (activeOrder == null) {
                    item {
                        Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 2.dp, modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("Order Masuk · Prioritas Mahasiswa UNMER", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = MaterialTheme.colorScheme.primary)
                                Text("Kampus Unmer (Dieng) → Jl. Soekarno-Hatta (Suhat)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text("Blind Van · 5.2 km · +1 Helper · Estimasi Upah: Rp 128.400", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Button(
                                    onClick = onAcceptSampleOrder,
                                    enabled = state.driverOnline,
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Text("Terima Order UNMER Sekarang", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                } else {
                    item {
                        Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 2.dp, modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Order Aktif #${activeOrder.id}", fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.primary)
                                Text("${activeOrder.pickup.name} → ${activeOrder.dropoff.name}", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text("Status saat ini: ${activeOrder.status.label}", fontSize = 12.sp)
                                Text("Total Tarif: ${RelokaRepository.formatRupiah(activeOrder.totalPrice)}", fontWeight = FontWeight.ExtraBold)
                                val next = when (activeOrder.status) {
                                    OrderStatus.SEARCHING, OrderStatus.PICKUP -> OrderStatus.LOADING
                                    OrderStatus.LOADING -> OrderStatus.TRANSIT
                                    OrderStatus.TRANSIT -> OrderStatus.COMPLETED
                                    else -> null
                                }
                                if (next != null) {
                                    Button(
                                        onClick = { onUpdateOrderStatus(activeOrder.id, next) },
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(12.dp)
                                    ) {
                                        Text("Update Status: ${next.label}", fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            DriverTab.EARNINGS -> {
                item {
                    Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 2.dp, modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("Saldo Pendapatan Mitra", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(RelokaRepository.formatRupiah(state.driverBalance), fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF059669))
                            Button(
                                onClick = { onWithdrawEarnings(100_000L, "BCA") },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Tarik Saldo Rp 100.000 ke BCA", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            DriverTab.CHAT -> {
                item {
                    var msg by remember { mutableStateOf("") }
                    Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Chat Cepat ke Penumpang", fontWeight = FontWeight.Bold)
                            OutlinedTextField(
                                value = msg,
                                onValueChange = { msg = it },
                                label = { Text("Pesan untuk mahasiswa...") },
                                modifier = Modifier.fillMaxWidth()
                            )
                            Button(
                                onClick = {
                                    onSendDriverMessage(msg)
                                    msg = ""
                                },
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text("Kirim Pesan")
                            }
                        }
                    }
                }
            }

            DriverTab.PROFILE -> {
                item {
                    Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("Profil Armada Mitra", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            Text("Nama: ${state.driverProfile.name}")
                            Text("Armada: ${state.driverProfile.vehicle}")
                            Text("Plat Nomor: ${state.driverProfile.plate}")
                            Text("Rating: ★ ${state.driverProfile.rating} (${state.driverProfile.tripsCount} trip)")
                            OutlinedButton(onClick = { showEditDriverDialog = true }, modifier = Modifier.fillMaxWidth()) {
                                Text("Edit Profil Mitra")
                            }
                            Button(onClick = onSwitchToUserMode, modifier = Modifier.fillMaxWidth()) {
                                Text("Kembali ke Mode Pengguna")
                            }
                        }
                    }
                }
            }
        }
    }

    if (showEditDriverDialog) {
        var dName by remember { mutableStateOf(state.driverProfile.name) }
        var dPlate by remember { mutableStateOf(state.driverProfile.plate) }
        var dVehicle by remember { mutableStateOf(state.driverProfile.vehicle) }
        AlertDialog(
            onDismissRequest = { showEditDriverDialog = false },
            title = { Text("Edit Profil Mitra Driver") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = dName, onValueChange = { dName = it }, label = { Text("Nama Mitra") })
                    OutlinedTextField(value = dPlate, onValueChange = { dPlate = it }, label = { Text("Plat Nomor") })
                    OutlinedTextField(value = dVehicle, onValueChange = { dVehicle = it }, label = { Text("Jenis Armada") })
                }
            },
            confirmButton = {
                Button(onClick = {
                    onUpdateDriverProfile(state.driverProfile.copy(name = dName, plate = dPlate, vehicle = dVehicle))
                    showEditDriverDialog = false
                }) { Text("Simpan") }
            }
        )
    }
}
