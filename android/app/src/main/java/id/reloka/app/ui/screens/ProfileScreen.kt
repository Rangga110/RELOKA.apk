package id.reloka.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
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
import id.reloka.app.model.*

@Composable
fun ProfileScreen(
    state: RelokaUiState,
    onToggleDarkMode: () -> Unit,
    onUpdateProfile: (UserProfile) -> Unit,
    onSwitchToDriverMode: () -> Unit,
    onRedeemPoints: (Int) -> Unit,
    onAddAddress: (SavedAddress) -> Unit,
    onDeleteAddress: (String) -> Unit,
    onBookFromAddress: (String) -> Unit,
    onOpenSupportChat: () -> Unit,
    onConnectWeb3: (String) -> Unit = {},
    onDisconnectWeb3: () -> Unit = {},
    onSwitchWeb3Network: (BlockchainNetwork) -> Unit = {},
    onRedeemRlk: (Int) -> Unit = {},
    onConnectServer: (String, String) -> Unit = { _, _ -> },
    onDisconnectServer: () -> Unit = {}
) {
    var showEditDialog by remember { mutableStateOf(false) }
    var showAddAddressDialog by remember { mutableStateOf(false) }
    var showServerDialog by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp, 16.dp, 16.dp, 96.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // User Profile Header Card
        item {
            Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(20.dp), tonalElevation = 2.dp, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Box(
                            modifier = Modifier
                                .size(52.dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.primaryContainer),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.Person, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(state.userProfile.name, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                            Text(state.userProfile.campusOrJob, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("${state.userProfile.email} · ${state.userProfile.phone}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        IconButton(onClick = { showEditDialog = true }) {
                            Icon(Icons.Default.Edit, contentDescription = "Edit Profil")
                        }
                    }

                    if (state.userProfile.ktmVerified) {
                        Surface(color = Color(0xFFECFDF5), shape = RoundedCornerShape(50)) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(Icons.Default.Verified, contentDescription = null, tint = Color(0xFF059669), modifier = Modifier.size(16.dp))
                                Text(
                                    text = "Verifikasi KTM Mahasiswa UNMER Malang – Aktif (Prioritas)",
                                    color = Color(0xFF065F46),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }

        // Mode Switcher & Dark Mode
        item {
            Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Tampilan Mode Gelap", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text(if (state.isDarkMode) "Aktif" else "Nonaktif (Mode Terang)", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Switch(checked = state.isDarkMode, onCheckedChange = { onToggleDarkMode() })
                    }

                    Button(
                        onClick = onSwitchToDriverMode,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.LocalShipping, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Beralih ke Mode Mitra Driver RELOKA", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Reloka Web3 Wallet Card
        item {
            Surface(color = Color(0xFF0F172A), shape = RoundedCornerShape(20.dp), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column {
                            Text("RelokaChain Web3 Wallet", color = Color(0xFF34D399), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold)
                            Text("${state.web3Wallet.rlkBalance} RLK Token", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                        }
                        OutlinedButton(onClick = { onRedeemRlk(50) }, shape = RoundedCornerShape(12.dp)) {
                            Text("Tukar 50 RLK", color = Color(0xFFFBBF24), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        BlockchainNetwork.entries.forEach { net ->
                            FilterChip(
                                selected = state.web3Wallet.network == net,
                                onClick = { onSwitchWeb3Network(net) },
                                label = { Text(net.label, fontSize = 11.sp) }
                            )
                        }
                    }

                    if (state.web3Wallet.connected) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                "${state.web3Wallet.provider} · ${state.web3Wallet.address}",
                                color = Color(0xFFCBD5E1),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                            TextButton(onClick = onDisconnectWeb3) {
                                Text("Putuskan", color = Color(0xFFF87171), fontSize = 11.sp)
                            }
                        }
                    } else {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { onConnectWeb3("MetaMask") },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("MetaMask", fontSize = 12.sp)
                            }
                            OutlinedButton(
                                onClick = { onConnectWeb3("WalletConnect") },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("WalletConnect", color = Color.White, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        // RelokaPoints
        item {
            Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("RelokaPoints Loyalty", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Text("${state.relokaPoints} Poin tersedia", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    }
                    Button(onClick = { onRedeemPoints(500) }, shape = RoundedCornerShape(12.dp)) {
                        Text("Tukar 500 Poin", fontSize = 11.sp)
                    }
                }
            }
        }

        // Saved Addresses
        item {
            Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Alamat Tersimpan", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        TextButton(onClick = { showAddAddressDialog = true }) {
                            Text("+ Tambah", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    state.savedAddresses.forEach { addr ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(addr.label, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                Text("${addr.detail} (${addr.floor.label})", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Row {
                                TextButton(onClick = { onBookFromAddress(addr.locationId) }) {
                                    Text("Pesan", fontSize = 11.sp)
                                }
                                IconButton(onClick = { onDeleteAddress(addr.id) }) {
                                    Icon(Icons.Default.Delete, contentDescription = "Hapus", modifier = Modifier.size(18.dp))
                                }
                            }
                        }
                    }
                }
            }
        }

        // Sinkronisasi Akun Server RELOKA
        item {
            Surface(color = MaterialTheme.colorScheme.surface, shape = RoundedCornerShape(18.dp), tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Sinkronisasi Akun Server", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Text(
                            text = if (state.serverPaired) "Akun tersinkron ke server RELOKA" else "Hubungkan dengan kode 6-digit dari web RELOKA",
                            fontSize = 11.sp,
                            color = if (state.serverPaired) Color(0xFF059669) else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    if (state.serverPaired) {
                        TextButton(onClick = onDisconnectServer) {
                            Text("Putuskan", color = MaterialTheme.colorScheme.error, fontSize = 11.sp)
                        }
                    } else {
                        Button(onClick = { showServerDialog = true }, shape = RoundedCornerShape(12.dp)) {
                            Text(if (state.isSyncingServer) "..." else "Hubungkan", fontSize = 11.sp)
                        }
                    }
                }
            }
        }

        // Help Center
        item {
            OutlinedButton(
                onClick = onOpenSupportChat,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Default.HelpOutline, contentDescription = null)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Pusat Bantuan RelokaCare Malang")
            }
        }
    }

    if (showServerDialog) {
        var urlInput by remember { mutableStateOf(state.serverUrl) }
        var codeInput by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = { showServerDialog = false },
            title = { Text("Hubungkan ke Server RELOKA", fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        "Buka tab Akun di web RELOKA, klik 'Buat Kode', lalu masukkan kode 6-digit di bawah ini.",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        FilterChip(
                            selected = "ais-pre-" in urlInput,
                            onClick = { urlInput = "https://ais-pre-u4mkyosg5gifo5zuvlr7sn-73507837000.asia-northeast1.run.app" },
                            label = { Text("Server Cloud", fontSize = 10.sp) }
                        )
                        FilterChip(
                            selected = "10.0.2.2" in urlInput,
                            onClick = { urlInput = "http://10.0.2.2:3000" },
                            label = { Text("Emulator Lokal", fontSize = 10.sp) }
                        )
                    }
                    OutlinedTextField(
                        value = urlInput,
                        onValueChange = { urlInput = it },
                        label = { Text("URL Server") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = codeInput,
                        onValueChange = { codeInput = it.filter { ch -> ch.isDigit() }.take(6) },
                        label = { Text("Kode Hubung 6-Digit") },
                        placeholder = { Text("123456") },
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                Button(
                    enabled = codeInput.length == 6 && urlInput.isNotBlank(),
                    onClick = {
                        onConnectServer(urlInput, codeInput)
                        showServerDialog = false
                    }
                ) {
                    Text("Hubungkan")
                }
            },
            dismissButton = {
                TextButton(onClick = { showServerDialog = false }) { Text("Batal") }
            }
        )
    }

    if (showEditDialog) {
        var name by remember { mutableStateOf(state.userProfile.name) }
        var email by remember { mutableStateOf(state.userProfile.email) }
        var phone by remember { mutableStateOf(state.userProfile.phone) }
        var campus by remember { mutableStateOf(state.userProfile.campusOrJob) }
        var nim by remember { mutableStateOf(state.userProfile.nimOrId) }

        AlertDialog(
            onDismissRequest = { showEditDialog = false },
            title = { Text("Edit Profil Pengguna", fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Nama Lengkap") }, singleLine = true)
                    OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email") }, singleLine = true)
                    OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("No. WhatsApp") }, singleLine = true)
                    OutlinedTextField(value = campus, onValueChange = { campus = it }, label = { Text("Kampus / Instansi") }, singleLine = true)
                    OutlinedTextField(value = nim, onValueChange = { nim = it }, label = { Text("NIM / ID") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(onClick = {
                    onUpdateProfile(
                        state.userProfile.copy(
                            name = name.ifBlank { state.userProfile.name },
                            email = email.ifBlank { state.userProfile.email },
                            phone = phone.ifBlank { state.userProfile.phone },
                            campusOrJob = campus.ifBlank { state.userProfile.campusOrJob },
                            nimOrId = nim.ifBlank { state.userProfile.nimOrId }
                        )
                    )
                    showEditDialog = false
                }) {
                    Text("Simpan")
                }
            },
            dismissButton = {
                TextButton(onClick = { showEditDialog = false }) { Text("Batal") }
            }
        )
    }

    if (showAddAddressDialog) {
        var label by remember { mutableStateOf("") }
        var detail by remember { mutableStateOf("") }
        var locId by remember { mutableStateOf("unmer") }

        AlertDialog(
            onDismissRequest = { showAddAddressDialog = false },
            title = { Text("Tambah Alamat Malang", fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = label, onValueChange = { label = it }, label = { Text("Label (misal: Kost Dieng)") }, singleLine = true)
                    OutlinedTextField(value = detail, onValueChange = { detail = it }, label = { Text("Detail Alamat") })
                }
            },
            confirmButton = {
                Button(onClick = {
                    if (label.isNotBlank() && detail.isNotBlank()) {
                        onAddAddress(
                            SavedAddress(
                                id = "addr-${System.currentTimeMillis()}",
                                label = label.trim(),
                                locationId = locId,
                                detail = detail.trim(),
                                floor = FloorOption.LANTAI_1
                            )
                        )
                        showAddAddressDialog = false
                    }
                }) {
                    Text("Simpan")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAddAddressDialog = false }) { Text("Batal") }
            }
        )
    }
}
