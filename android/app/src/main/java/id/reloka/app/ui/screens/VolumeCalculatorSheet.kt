package id.reloka.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Remove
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
import id.reloka.app.model.FleetId

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun VolumeCalculatorSheet(
    initialQuantities: Map<String, Int>,
    onApplyRecommendation: (FleetId, Map<String, Int>, List<String>) -> Unit,
    onClose: () -> Unit
) {
    var quantities by remember { mutableStateOf(initialQuantities) }
    val recommendation = remember(quantities) {
        RelokaRepository.calculateVolumeRecommendation(quantities)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("Kalkulator Volume Barang", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                        Text("Hitung otomatis Blind Van vs Pickup", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onClose) {
                        Icon(Icons.Default.Close, contentDescription = "Tutup")
                    }
                },
                actions = {
                    TextButton(onClick = { quantities = emptyMap() }) {
                        Text("Reset")
                    }
                }
            )
        },
        bottomBar = {
            Surface(tonalElevation = 6.dp, modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Rekomendasi: ${recommendation.fleetId.displayName}",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = "${recommendation.totalVolumeM3} m3 · ${recommendation.totalWeightKg} kg",
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp
                        )
                    }
                    LinearProgressIndicator(
                        progress = { (recommendation.fillPercent / 100f).coerceIn(0f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(50))
                    )
                    Text(
                        text = recommendation.reason,
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Button(
                        onClick = {
                            onApplyRecommendation(
                                recommendation.fleetId,
                                quantities,
                                recommendation.selectedChipNames
                            )
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Text("Terapkan ${recommendation.fleetId.displayName}", fontWeight = FontWeight.Bold)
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
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(RelokaRepository.cargoVolumeItems, key = { it.id }) { item ->
                val count = quantities[item.id] ?: 0
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    shape = RoundedCornerShape(16.dp),
                    tonalElevation = 1.dp,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(item.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text(
                                "${item.dimensions} · ${item.volumeM3} m3 · ${item.weightKg} kg",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            IconButton(
                                onClick = {
                                    if (count > 0) {
                                        quantities = quantities.toMutableMap().apply {
                                            if (count == 1) remove(item.id) else put(item.id, count - 1)
                                        }
                                    }
                                },
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(MaterialTheme.colorScheme.surfaceVariant)
                            ) {
                                Icon(Icons.Default.Remove, contentDescription = "Kurangi", modifier = Modifier.size(16.dp))
                            }
                            Text(
                                text = count.toString(),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 14.sp,
                                color = if (count > 0) MaterialTheme.colorScheme.primary else Color.Gray
                            )
                            IconButton(
                                onClick = {
                                    quantities = quantities.toMutableMap().apply { put(item.id, count + 1) }
                                },
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(MaterialTheme.colorScheme.primaryContainer)
                            ) {
                                Icon(
                                    Icons.Default.Add,
                                    contentDescription = "Tambah",
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
