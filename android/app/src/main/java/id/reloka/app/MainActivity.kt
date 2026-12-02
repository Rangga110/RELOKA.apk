package id.reloka.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import id.reloka.app.model.*
import id.reloka.app.ui.screens.*
import id.reloka.app.ui.theme.RelokaTheme
import id.reloka.app.viewmodel.RelokaViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            RelokaRootApp()
        }
    }
}

@Composable
fun RelokaRootApp(viewModel: RelokaViewModel = viewModel()) {
    val state by viewModel.uiState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(state.toastMessage) {
        val msg = state.toastMessage
        if (msg != null) {
            snackbarHostState.showSnackbar(msg)
            viewModel.clearToast()
        }
    }

    val activeOrder = state.orders.find {
        it.status == OrderStatus.SEARCHING || it.status == OrderStatus.PICKUP ||
            it.status == OrderStatus.LOADING || it.status == OrderStatus.TRANSIT
    }

    val trackingOrder = state.orders.find { it.id == state.trackingOrderId }

    RelokaTheme(darkTheme = state.isDarkMode) {
        when {
            state.isAIScannerOpen -> {
                RelokaAIScannerSheet(
                    onApplyResult = { fleet, quantities, chips ->
                        viewModel.applyAIScanRecommendation(fleet, quantities, chips)
                    },
                    onClose = { viewModel.closeAIScanner() }
                )
            }
            state.isAIChatOpen -> {
                RelokaAIChatSheet(
                    messages = state.aiChatMessages,
                    onSendPrompt = { viewModel.sendAIChatMessage(it) },
                    onAction = { actionType ->
                        viewModel.closeAIChat()
                        when (actionType) {
                            "scanner" -> viewModel.openAIScanner()
                            "book_pickup" -> viewModel.openBooking(ServiceId.APARTEMEN, FleetId.PICKUP_BAK, "unmer")
                            "book_unmer" -> viewModel.openBooking(ServiceId.KOST, FleetId.BLIND_VAN, "unmer", "suhat", "UNMERHEMAT")
                        }
                    },
                    onClose = { viewModel.closeAIChat() }
                )
            }
            state.isVolumeCalcOpen -> {
                VolumeCalculatorSheet(
                    initialQuantities = state.volumeQuantities,
                    onApplyRecommendation = { fleet, quantities, chips ->
                        viewModel.applyVolumeRecommendation(fleet, quantities, chips)
                    },
                    onClose = { viewModel.closeVolumeCalculator() }
                )
            }
            state.isBookingOpen -> {
                BookingFlowSheet(
                    state = state,
                    onOpenVolumeCalculator = { viewModel.openVolumeCalculator() },
                    onOpenAIScanner = { viewModel.openAIScanner() },
                    onConfirmOrder = { viewModel.confirmOrder(it) },
                    onClose = { viewModel.closeBooking() }
                )
            }
            trackingOrder != null -> {
                LiveTrackingScreen(
                    order = trackingOrder,
                    onUpdateStatus = { id, st -> viewModel.updateOrderStatus(id, st) },
                    onCompleteWithReview = { id, rating, tip -> viewModel.completeOrderWithReview(id, rating, tip) },
                    onSaveManifest = { id, checklist -> viewModel.saveOrderManifest(id, checklist) },
                    onOpenChatWithDriver = {
                        viewModel.closeTracking()
                        viewModel.selectUserTab(UserTab.CHAT)
                        viewModel.selectChatThread("thread-budi")
                    },
                    onClose = { viewModel.closeTracking() }
                )
            }
            else -> {
                Scaffold(
                    containerColor = MaterialTheme.colorScheme.background,
                    snackbarHost = { SnackbarHost(snackbarHostState) },
                    floatingActionButton = {
                        if (state.appMode == AppMode.USER && state.activeChatThreadId == null) {
                            ExtendedFloatingActionButton(
                                onClick = { viewModel.openAIChat() },
                                containerColor = Color(0xFF0F172A),
                                contentColor = Color.White,
                                icon = { Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = Color(0xFFFBBF24)) },
                                text = { Text("Tanya RelokaAI", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                            )
                        }
                    },
                    bottomBar = {
                        val hideNav = state.appMode == AppMode.USER &&
                            state.activeUserTab == UserTab.CHAT &&
                            state.activeChatThreadId != null
                        if (!hideNav) {
                            NavigationBar(
                                containerColor = MaterialTheme.colorScheme.surface,
                                tonalElevation = 4.dp
                            ) {
                                if (state.appMode == AppMode.USER) {
                                    UserTab.entries.forEach { tab ->
                                        val icon = when (tab) {
                                            UserTab.HOME -> Icons.Default.Home
                                            UserTab.ORDERS -> Icons.Default.ReceiptLong
                                            UserTab.CHAT -> Icons.AutoMirrored.Filled.Chat
                                            UserTab.PROFILE -> Icons.Default.Person
                                        }
                                        NavigationBarItem(
                                            selected = state.activeUserTab == tab,
                                            onClick = { viewModel.selectUserTab(tab) },
                                            icon = { Icon(icon, contentDescription = tab.label) },
                                            label = { Text(tab.label, fontSize = 11.sp) },
                                            colors = NavigationBarItemDefaults.colors(
                                                selectedIconColor = MaterialTheme.colorScheme.primary,
                                                selectedTextColor = MaterialTheme.colorScheme.primary,
                                                indicatorColor = MaterialTheme.colorScheme.primaryContainer
                                            )
                                        )
                                    }
                                } else {
                                    DriverTab.entries.forEach { tab ->
                                        val icon = when (tab) {
                                            DriverTab.JOBS -> Icons.Default.Work
                                            DriverTab.EARNINGS -> Icons.Default.AccountBalanceWallet
                                            DriverTab.CHAT -> Icons.AutoMirrored.Filled.Chat
                                            DriverTab.PROFILE -> Icons.Default.LocalShipping
                                        }
                                        NavigationBarItem(
                                            selected = state.activeDriverTab == tab,
                                            onClick = { viewModel.selectDriverTab(tab) },
                                            icon = { Icon(icon, contentDescription = tab.label) },
                                            label = { Text(tab.label, fontSize = 11.sp) },
                                            colors = NavigationBarItemDefaults.colors(
                                                selectedIconColor = MaterialTheme.colorScheme.primary,
                                                selectedTextColor = MaterialTheme.colorScheme.primary,
                                                indicatorColor = MaterialTheme.colorScheme.primaryContainer
                                            )
                                        )
                                    }
                                }
                            }
                        }
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                        if (state.appMode == AppMode.DRIVER) {
                            DriverModeScreen(
                                state = state,
                                activeOrder = activeOrder,
                                onToggleOnline = { viewModel.toggleDriverOnline(it) },
                                onToggleDarkMode = { viewModel.toggleDarkMode() },
                                onAcceptSampleOrder = { viewModel.acceptIncomingDriverSampleOrder() },
                                onUpdateOrderStatus = { id, st -> viewModel.updateOrderStatus(id, st) },
                                onWithdrawEarnings = { amt, bank -> viewModel.withdrawDriverEarnings(amt, bank) },
                                onSendDriverMessage = { viewModel.sendDriverChatMessage(it) },
                                onUpdateDriverProfile = { viewModel.updateDriverProfile(it) },
                                onSwitchToUserMode = { viewModel.switchAppMode(AppMode.USER) }
                            )
                        } else {
                            when (state.activeUserTab) {
                                UserTab.HOME -> HomeScreen(
                                    state = state,
                                    activeOrder = activeOrder,
                                    onToggleDarkMode = { viewModel.toggleDarkMode() },
                                    onLocationSelected = { viewModel.setCurrentLocation(it) },
                                    onTopUp = { viewModel.topUpWallet(it) },
                                    onStartBooking = { srv, fleet, pId, dId, voucher ->
                                        viewModel.openBooking(srv, fleet, pId, dId, voucher)
                                    },
                                    onOpenVolumeCalculator = { viewModel.openVolumeCalculator() },
                                    onOpenAIScanner = { viewModel.openAIScanner() },
                                    onOpenAIChat = { viewModel.openAIChat() },
                                    onOpenTracking = { viewModel.openTracking(it) },
                                    onMarkNotificationsRead = { viewModel.markAllNotificationsRead() }
                                )
                                UserTab.ORDERS -> OrdersScreen(
                                    orders = state.orders,
                                    onTrackOrder = { viewModel.openTracking(it) },
                                    onRebookOrder = { srv, fleet, pId, dId ->
                                        viewModel.openBooking(srv, fleet, pId, dId)
                                    },
                                    onCancelScheduled = { viewModel.cancelScheduledOrder(it) }
                                )
                                UserTab.CHAT -> ChatScreen(
                                    threads = state.chatThreads,
                                    activeThreadId = state.activeChatThreadId,
                                    onSelectThread = { viewModel.selectChatThread(it) },
                                    onSendMessage = { id, msg -> viewModel.sendUserChatMessage(id, msg) }
                                )
                                UserTab.PROFILE -> ProfileScreen(
                                    state = state,
                                    onToggleDarkMode = { viewModel.toggleDarkMode() },
                                    onUpdateProfile = { viewModel.updateUserProfile(it) },
                                    onSwitchToDriverMode = { viewModel.switchAppMode(AppMode.DRIVER) },
                                    onRedeemPoints = { viewModel.redeemPoints(it) },
                                    onAddAddress = { viewModel.addSavedAddress(it) },
                                    onDeleteAddress = { viewModel.deleteSavedAddress(it) },
                                    onBookFromAddress = { locId -> viewModel.openBooking(pickupId = locId) },
                                    onOpenSupportChat = {
                                        viewModel.selectUserTab(UserTab.CHAT)
                                        viewModel.selectChatThread("thread-cs")
                                    },
                                    onConnectWeb3 = { viewModel.connectWeb3Wallet(it) },
                                    onDisconnectWeb3 = { viewModel.disconnectWeb3Wallet() },
                                    onSwitchWeb3Network = { viewModel.switchWeb3Network(it) },
                                    onRedeemRlk = { viewModel.redeemRlkTokens(it) },
                                    onConnectServer = { url, code -> viewModel.connectAndSyncWithServer(url, code) },
                                    onDisconnectServer = { viewModel.disconnectServerSession() }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
