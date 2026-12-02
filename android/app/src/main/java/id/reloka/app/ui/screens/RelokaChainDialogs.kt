package id.reloka.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.reloka.app.data.RelokaRepository
import id.reloka.app.model.EscrowStatus
import id.reloka.app.model.ManifestChecklistItem
import id.reloka.app.model.OrderRecord

@Composable
fun OnChainProofDialog(
    order: OrderRecord,
    onDismiss: () -> Unit
) {
    val isReleased = order.escrowStatus == EscrowStatus.RELEASED
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = {
            Icon(
                imageVector = if (isReleased) Icons.Default.VerifiedUser else Icons.Default.Lock,
                contentDescription = null,
                tint = Color(0xFF059669)
            )
        },
        title = {
            Text("Bukti Smart Contract Escrow", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Jaringan: ${order.escrowNetwork.label} · Block #${order.escrowBlockNumber}", fontSize = 12.sp)
                Text(
                    text = "Status: ${order.escrowStatus.name}",
                    fontWeight = FontWeight.ExtraBold,
                    color = if (isReleased) Color(0xFF059669) else Color(0xFF2563EB)
                )
                Text("Nominal Terkunci: ${RelokaRepository.formatRupiah(order.totalPrice)}", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Text("Tx Hash: ${RelokaRepository.truncateHash(order.escrowTxHash)}", fontSize = 11.sp)
                Text("Contract: ${RelokaRepository.truncateHash(order.escrowContractAddress)}", fontSize = 11.sp)
                if (order.manifestHash != null) {
                    Text("Manifest Hash: ${RelokaRepository.truncateHash(order.manifestHash)}", fontSize = 11.sp, color = Color(0xFF059669))
                }
                Text(
                    "Dana hanya dicairkan otomatis ke Mitra Driver setelah Anda mengonfirmasi barang tiba dengan aman.",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        },
        confirmButton = {
            Button(onClick = onDismiss, shape = RoundedCornerShape(12.dp)) {
                Text("Tutup Bukti On-Chain")
            }
        }
    )
}

@Composable
fun OnChainManifestDialog(
    order: OrderRecord,
    onSaveManifest: (List<ManifestChecklistItem>) -> Unit,
    onDismiss: () -> Unit
) {
    val initialItems = remember(order.id) {
        if (order.manifestChecklist.isNotEmpty()) {
            order.manifestChecklist
        } else {
            order.cargoItems.ifEmpty { listOf("Kasur Lipat", "Kardus Pakaian") }.map {
                ManifestChecklistItem(item = it, condition = "Baik & Utuh", verified = true)
            }
        }
    }
    var checklist by remember { mutableStateOf(initialItems) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Berita Acara Digital (On-Chain)", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Checklist kondisi barang saat serah terima untuk bukti asuransi anti-manipulasi.", fontSize = 11.sp)
                checklist.forEachIndexed { idx, row ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF059669), modifier = Modifier.size(16.dp))
                            Text(row.item, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                        FilterChip(
                            selected = row.condition == "Baik & Utuh",
                            onClick = {
                                val nextCond = if (row.condition == "Baik & Utuh") "Perlu Hati-hati" else "Baik & Utuh"
                                checklist = checklist.toMutableList().also { it[idx] = row.copy(condition = nextCond) }
                            },
                            label = { Text(row.condition, fontSize = 10.sp) }
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(onClick = { onSaveManifest(checklist) }, shape = RoundedCornerShape(12.dp)) {
                Text("Simpan ke RelokaChain")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Batal") }
        }
    )
}
