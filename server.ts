import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  exchangeMobilePairingCode,
  issueMobilePairingCode,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  addSavedAddressInDb,
  appendChatMessageInDb,
  cancelScheduledOrderInDb,
  completeOrderWithReviewInDb,
  createOrderInDb,
  deleteSavedAddressInDb,
  getBootstrapData,
  logAIScanInDb,
  markAllNotificationsReadInDb,
  markThreadReadInDb,
  redeemRelokaPointsInDb,
  redeemRlkTokensInDb,
  saveOrderManifestInDb,
  topUpWalletInDb,
  updateDriverProfileInDb,
  updateOrderStatusInDb,
  updateUserProfileInDb,
  updateWeb3WalletInDb,
  withdrawDriverBalanceInDb,
} from './src/db/relokaStore.ts';
import {
  analyzeRoomWithAI,
  askRelokaAI,
  predictRouteWithAI,
} from './src/lib/gemini.ts';
import type {
  DriverProfile,
  ManifestChecklistItem,
  OrderRecord,
  OrderStatus,
  SavedAddress,
  UserProfile,
  Web3WalletState,
} from './src/types/reloka.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'searching',
  'pickup',
  'loading',
  'transit',
  'completed',
  'scheduled',
]);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check endpoint (non-DB diagnostic)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'reloka-api' });
  });

  // Generate 6-digit single-use pairing code for Android Studio app
  app.post('/api/mobile/link-code', requireAuth, (req: AuthRequest, res) => {
    const result = issueMobilePairingCode({
      uid: req.user!.uid,
      email: req.user!.email,
      name: req.user!.name,
      picture: req.user!.picture,
    });
    res.json(result);
  });

  // Exchange 6-digit pairing code for a signed Bearer token for Android client
  app.post('/api/mobile/exchange-code', (req, res) => {
    const code = String(req.body?.code || '').trim();
    const exchanged = exchangeMobilePairingCode(code);
    if (!exchanged) {
      return res.status(401).json({
        error: 'Kode hubung tidak valid atau sudah kedaluwarsa. Buat ulang di web RELOKA.',
      });
    }
    res.json(exchanged);
  });

  // Bootstrap all user data from PostgreSQL (auto-creates & seeds on first login)
  app.get('/api/bootstrap', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'sobat.reloka@malang.id';
      const displayName = req.user!.name;
      const photoUrl = req.user!.picture;
      const data = await getBootstrapData(uid, email, displayName, photoUrl);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal memuat data akun.' });
    }
  });

  // Update User Profile
  app.put('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as Partial<UserProfile>;
      if (!body?.name || typeof body.name !== 'string' || !body.name.trim()) {
        return res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
      }
      const updated = await updateUserProfileInDb(req.user!.uid, {
        name: body.name.trim(),
        email: (body.email || req.user!.email || '').trim(),
        phone: (body.phone || '0857-9012-3488').trim(),
        campusOrJob: (body.campusOrJob || 'Universitas Brawijaya (UB)').trim(),
        nimOrId: (body.nimOrId || '-').trim(),
        ktmVerified: Boolean(body.ktmVerified),
        avatarUrl: body.avatarUrl || '/src/assets/images/reloka_user_avatar_1796146986234.jpg',
      });
      res.json({
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        campusOrJob: updated.campusOrJob,
        nimOrId: updated.nimOrId,
        ktmVerified: updated.ktmVerified,
        avatarUrl: updated.avatarUrl,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal menyimpan profil.' });
    }
  });

  // Update Driver Profile
  app.put('/api/driver/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as Partial<DriverProfile>;
      if (!body?.name || !body?.plate || !body?.vehicle) {
        return res.status(400).json({ error: 'Data profil mitra driver tidak lengkap.' });
      }
      const saved = await updateDriverProfileInDb(req.user!.uid, {
        name: body.name.trim(),
        plate: body.plate.trim(),
        vehicle: body.vehicle.trim(),
        rating: Number(body.rating) || 4.9,
        tripsCount: Number(body.tripsCount) || 412,
        phone: (body.phone || '0812-3345-8890').trim(),
        avatarUrl: body.avatarUrl || '/src/assets/images/reloka_driver_budi_1796146986005.jpg',
      });
      res.json(saved);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal memperbarui profil mitra.' });
    }
  });

  // Withdraw Driver Balance
  app.post('/api/driver/withdraw', requireAuth, async (req: AuthRequest, res) => {
    try {
      const amount = Number(req.body?.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Nominal penarikan tidak valid.' });
      }
      const driverBalance = await withdrawDriverBalanceInDb(req.user!.uid, Math.round(amount));
      res.json({ driverBalance });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal memproses penarikan.' });
    }
  });

  // Top Up RelokaPay Wallet
  app.post('/api/wallet/topup', requireAuth, async (req: AuthRequest, res) => {
    try {
      const amount = Number(req.body?.amount);
      if (!Number.isFinite(amount) || amount < 10000 || amount > 50_000_000) {
        return res.status(400).json({ error: 'Nominal top up minimal Rp 10.000.' });
      }
      const result = await topUpWalletInDb(req.user!.uid, Math.round(amount));
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal mengisi saldo RelokaPay.' });
    }
  });

  // Redeem RelokaPoints
  app.post('/api/wallet/redeem-points', requireAuth, async (req: AuthRequest, res) => {
    try {
      const cost = Number(req.body?.cost);
      if (!Number.isFinite(cost) || cost <= 0) {
        return res.status(400).json({ error: 'Jumlah poin tidak valid.' });
      }
      const result = await redeemRelokaPointsInDb(req.user!.uid, Math.round(cost));
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Gagal menukar RelokaPoints.' });
    }
  });

  // Redeem RLK Tokens
  app.post('/api/wallet/redeem-rlk', requireAuth, async (req: AuthRequest, res) => {
    try {
      const cost = Number(req.body?.cost);
      if (!Number.isFinite(cost) || cost <= 0) {
        return res.status(400).json({ error: 'Jumlah RLK Token tidak valid.' });
      }
      const result = await redeemRlkTokensInDb(req.user!.uid, Math.round(cost));
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Gagal menukar RLK Token.' });
    }
  });

  // Update Web3 Wallet state
  app.put('/api/wallet/web3', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as Web3WalletState;
      if (!body || typeof body.connected !== 'boolean' || !body.network) {
        return res.status(400).json({ error: 'Data wallet Web3 tidak valid.' });
      }
      const saved = await updateWeb3WalletInDb(req.user!.uid, body);
      res.json(saved);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal memperbarui wallet Web3.' });
    }
  });

  // Saved Addresses CRUD
  app.post('/api/addresses', requireAuth, async (req: AuthRequest, res) => {
    try {
      const addr = req.body as SavedAddress;
      if (!addr?.label || !addr?.locationId || !addr?.detail || !addr?.floor) {
        return res.status(400).json({ error: 'Detail alamat tidak lengkap.' });
      }
      const saved = await addSavedAddressInDb(req.user!.uid, {
        id: addr.id || `addr-${Date.now()}`,
        label: addr.label.trim(),
        locationId: addr.locationId,
        detail: addr.detail.trim(),
        floor: addr.floor,
      });
      res.status(201).json(saved);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal menyimpan alamat.' });
    }
  });

  app.delete('/api/addresses/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await deleteSavedAddressInDb(req.user!.uid, String(req.params.id));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal menghapus alamat.' });
    }
  });

  // Orders CRUD
  app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const order = req.body as OrderRecord;
      if (!order?.id || !order?.pickup || !order?.dropoff || !order?.fleetId) {
        return res.status(400).json({ error: 'Data pesanan tidak lengkap.' });
      }
      const result = await createOrderInDb(req.user!.uid, order);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal membuat pesanan.' });
    }
  });

  app.patch('/api/orders/:id/status', requireAuth, async (req: AuthRequest, res) => {
    try {
      const status = req.body?.status as OrderStatus;
      if (!VALID_ORDER_STATUSES.has(status)) {
        return res.status(400).json({ error: 'Status pesanan tidak valid.' });
      }
      const result = await updateOrderStatusInDb(req.user!.uid, String(req.params.id), status);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal memperbarui status pesanan.' });
    }
  });

  app.put('/api/orders/:id/manifest', requireAuth, async (req: AuthRequest, res) => {
    try {
      const manifestHash = String(req.body?.manifestHash || '');
      const checklist = req.body?.checklist as ManifestChecklistItem[];
      if (!manifestHash || !Array.isArray(checklist)) {
        return res.status(400).json({ error: 'Data manifest on-chain tidak valid.' });
      }
      const result = await saveOrderManifestInDb(
        req.user!.uid,
        String(req.params.id),
        manifestHash,
        checklist
      );
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal menyimpan Berita Acara Digital.' });
    }
  });

  app.post('/api/orders/:id/complete', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rating = Number(req.body?.rating) || 5;
      const tipAmount = Math.max(0, Number(req.body?.tipAmount) || 0);
      const tags = Array.isArray(req.body?.tags) ? req.body.tags : [];
      const result = await completeOrderWithReviewInDb(req.user!.uid, String(req.params.id), {
        rating,
        tipAmount,
        tags,
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal menyelesaikan pesanan.' });
    }
  });

  app.delete('/api/orders/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await cancelScheduledOrderInDb(req.user!.uid, String(req.params.id));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal membatalkan jadwal pesanan.' });
    }
  });

  // Chat Messages
  app.post('/api/chat/:threadId/read', requireAuth, async (req: AuthRequest, res) => {
    try {
      await markThreadReadInDb(req.user!.uid, String(req.params.threadId));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal menandai pesan terbaca.' });
    }
  });

  app.post('/api/chat/:threadId/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      const text = String(req.body?.text || '').trim();
      const sender = req.body?.sender === 'driver' ? 'driver' : 'user';
      const timestamp = String(req.body?.timestamp || 'Baru saja');
      if (!text) {
        return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      }
      const savedMessage = await appendChatMessageInDb(
        req.user!.uid,
        String(req.params.threadId),
        sender,
        text,
        timestamp
      );
      res.status(201).json(savedMessage);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal mengirim pesan.' });
    }
  });

  // Notifications
  app.post('/api/notifications/read-all', requireAuth, async (req: AuthRequest, res) => {
    try {
      await markAllNotificationsReadInDb(req.user!.uid);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Gagal memperbarui notifikasi.' });
    }
  });

  // ============================================================================
  // Server-Side Gemini API Routes (RelokaAI)
  // ============================================================================
  app.post('/api/ai/chat', requireAuth, async (req: AuthRequest, res) => {
    try {
      const message = String(req.body?.message || '').trim();
      const history = Array.isArray(req.body?.history) ? req.body.history : [];
      if (!message) {
        return res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
      }
      const aiResult = await askRelokaAI(message, history);
      await logAIScanInDb(req.user!.uid, 'chat', message.slice(0, 140), undefined, {
        actionType: aiResult.actionType,
      }).catch(() => {});
      res.json(aiResult);
    } catch (error: any) {
      console.error('Gemini AI Chat error:', error);
      res.status(error?.status || 500).json({
        error:
          error?.message ||
          'Gagal menghubungi RelokaAI. Periksa GEMINI_API_KEY di panel Settings > Secrets.',
      });
    }
  });

  app.post('/api/ai/scan-room', requireAuth, async (req: AuthRequest, res) => {
    try {
      const imageBase64 = String(req.body?.imageBase64 || '').trim();
      const mimeType = String(req.body?.mimeType || 'image/jpeg').trim();
      const roomLabel = req.body?.roomLabel ? String(req.body.roomLabel) : undefined;

      if (!imageBase64) {
        return res.status(400).json({ error: 'Gambar ruangan wajib disertakan untuk pemindaian AI.' });
      }

      const scanResult = await analyzeRoomWithAI({
        imageBase64,
        mimeType,
        roomLabel,
      });

      await logAIScanInDb(
        req.user!.uid,
        'room_scan',
        scanResult.aiSummary,
        scanResult.recommendedFleet,
        {
          totalVolumeM3: scanResult.totalVolumeM3,
          totalWeightKg: scanResult.totalWeightKg,
          detectionsCount: scanResult.detections.length,
        }
      ).catch(() => {});

      res.json(scanResult);
    } catch (error: any) {
      console.error('Gemini AI Scan Room error:', error);
      res.status(error?.status || 500).json({
        error:
          error?.message ||
          'Gagal memindai foto kamar dengan Gemini AI. Periksa GEMINI_API_KEY di Settings > Secrets.',
      });
    }
  });

  app.post('/api/ai/route-insight', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { pickupName, pickupArea, dropoffName, dropoffArea, distanceKm, durationMin } =
        req.body || {};
      if (!pickupName || !dropoffName) {
        return res.status(400).json({ error: 'Data rute jemput & tujuan wajib diisi.' });
      }
      const insight = await predictRouteWithAI({
        pickupName: String(pickupName),
        pickupArea: String(pickupArea || 'Malang'),
        dropoffName: String(dropoffName),
        dropoffArea: String(dropoffArea || 'Malang'),
        distanceKm: Number(distanceKm) || 4.5,
        durationMin: Number(durationMin) || 15,
      });
      res.json(insight);
    } catch (error: any) {
      console.error('Gemini AI Route Insight error:', error);
      res.status(error?.status || 500).json({
        error:
          error?.message ||
          'Gagal memuat prediksi rute Gemini AI. Periksa GEMINI_API_KEY di Settings > Secrets.',
      });
    }
  });

  // Vite middleware for development OR static files in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { hmr: false, ws: false } : {}),
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed?.code) {
            return next();
          }
          const patchedCode = transformed.code.replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled when DISABLE_HMR=true */'
          );
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-cache');
          res.send(patchedCode);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RELOKA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
