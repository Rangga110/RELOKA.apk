package id.reloka.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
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
fun OrdersScreen(
    orders: List<OrderRecord>,
    onTrackOrder: (String) -> Unit,
    onRebookOrder: (ServiceId, FleetId, String, String) -> Unit,
    onCancelScheduled: (String) -> Unit
) {
    var selectedTab by remember { mutableIntStateOf(0) }
    val tabs = listOf("Berlangsung", "Riwayat", "Terjadwal")

    val filtered = remember(orders, selectedTab) {
        when (selectedTab) {
            0 -> orders.filter { it.status in listOf(OrderStatus.SEARCHING, OrderStatus.PICKUP, OrderStatus.LOADING, OrderStatus.TRANSIT) }
            1 -> orders.filter { it.status == OrderStatus.COMPLETED }
            else -> orders.filter { it.status == OrderStatus.SCHEDULED }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(top = 16.dp)
    ) {
        Text(
            text = "Pesanan Saya",
            fontSize = 20.sp,
            fontWeight = FontWeight.ExtraBold,
            modifier = Modifier.padding(horizontal = 16.dp)
        )
        Spacer(modifier = Modifier.height(12.dp))

        TabRow(selectedTabIndex = selectedTab) {
            tabs.forEachIndexed { index, title ->
                Tab(
                    selected = selectedTab == index,
                    onClick = { selectedTab = index },
                    text = { Text(title, fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                )
            }
        }

        if (filtered.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(
                    text = "Belum ada pesanan pada kategori ${tabs[selectedTab]}.",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(filtered, key = { it.id }) { order ->
                    Surface(
                        color = MaterialTheme.colorScheme.surface,
                        shape = RoundedCornerShape(18.dp),
                        tonalElevation = 2.dp,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "#${order.id} · ${order.fleetId.displayName}",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.primary
                                )
                                Surface(
                                    color = MaterialTheme.colorScheme.primaryContainer,
                                    shape = RoundedCornerShape(50)
                                ) {
                                    Text(
                                        text = order.status.label,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                    )
                                }
                            }

                            Text(
                                text = "${order.pickup.name} → ${order.dropoff.name}",
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                            Text(
                                text = "${order.createdAt} · ${order.distanceKm} km · ${order.paymentMethod.label}",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            if (order.escrowProtected) {
                                Text(
                                    text = "RelokaChain Escrow ${if (order.escrowStatus == EscrowStatus.RELEASED) "Cair (RELEASED)" else "Terkunci (LOCKED)"}",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF059669)
                                )
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = RelokaRepository.formatRupiah(order.totalPrice),
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 15.sp
                                )

                                when (order.status) {
                                    OrderStatus.COMPLETED -> {
                                        Button(
                                            onClick = {
                                                onRebookOrder(order.serviceId, order.fleetId, order.pickup.id, order.dropoff.id)
                                            },
                                            shape = RoundedCornerShape(12.dp)
                                        ) {
                                            Text("Pesan Lagi", fontSize = 12.sp)
                                        }
                                    }
                                    OrderStatus.SCHEDULED -> {
                                        OutlinedButton(
                                            onClick = { onCancelScheduled(order.id) },
                                            shape = RoundedCornerShape(12.dp)
                                        ) {
                                            Text("Batalkan Jadwal", fontSize = 12.sp)
                                        }
                                    }
                                    else -> {
                                        Button(
                                            onClick = { onTrackOrder(order.id) },
                                            shape = RoundedCornerShape(12.dp)
                                        ) {
                                            Text("Live Tracking", fontSize = 12.sp)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
