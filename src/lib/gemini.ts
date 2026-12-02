import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { AIRouteInsight, AIDetectedObject, FleetId } from '../types/reloka.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface AIChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export interface AIChatResponsePayload {
  reply: string;
  actionType: 'none' | 'scanner' | 'book_suhat' | 'book_pickup';
}

export async function askRelokaAI(
  message: string,
  history: AIChatHistoryItem[] = []
): Promise<AIChatResponsePayload> {
  const ai = getGeminiClient();

  const recentHistory = history
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'Pengguna' : 'RelokaAI'}: ${h.text}`)
    .join('\n');

  const prompt = recentHistory
    ? `Riwayat percakapan singkat:\n${recentHistory}\n\nPertanyaan terbaru pengguna: ${message}`
    : message;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'Kamu adalah RelokaAI, asisten pintar aplikasi pindahan RELOKA khusus wilayah Malang Raya dengan layanan PRIORITAS untuk mahasiswa Universitas Merdeka Malang (UNMER — area Jl. Terusan Dieng, Bandulan, Pisang Candi, Sukun), serta menjangkau Sumbersari, Suhat, Dinoyo, Tlogomas, Sawojajar, Klojen, dan Blimbing. ' +
        'Jawab dalam Bahasa Indonesia yang ramah, ringkas, dan praktis. ' +
        'Informasi tarif dasar RELOKA: Motor Box (maks 50 kg, mulai Rp 18.000 + Rp 2.500/km), Blind Van (maks 500 kg, mulai Rp 65.000 + Rp 4.500/km, tertutup aman dari hujan), Pickup Bak (maks 1.000 kg, mulai Rp 115.000 + Rp 6.500/km, cocok lemari/kulkas/springbed), Truk Engkel CDE (maks 2.000 kg, mulai Rp 240.000 + Rp 9.500/km). ' +
        'Voucher prioritas mahasiswa UNMER & Malang: UNMERHEMAT (prioritas UNMER potongan Rp 20.000 + jemput kilat <8 mnt area Dieng/Bandulan), MABAMALANG (potongan Rp 15.000), AKHIRBULAN (diskon 20% maks Rp 25.000), SUHATHEMAT (potongan Rp 10.000). ' +
        'Jika user butuh scan barang/foto kamar, set actionType="scanner". Jika tanya rute kost Suhat/Sumbersari/Lowokwaru/Unmer, set actionType="book_suhat". Jika butuh angkut barang besar seperti kulkas/lemari, set actionType="book_pickup". Selain itu set actionType="none". Batasi jawaban maksimal 4-5 kalimat atau poin singkat.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Jawaban lengkap dan ramah dalam Bahasa Indonesia.',
          },
          actionType: {
            type: Type.STRING,
            description: 'Pilih salah satu: none, scanner, book_suhat, book_pickup',
          },
        },
        required: ['reply', 'actionType'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const raw = (response.text ?? '{}').trim();
  const parsed = JSON.parse(raw) as { reply?: string; actionType?: string };
  const validActions = new Set(['none', 'scanner', 'book_suhat', 'book_pickup']);
  const actionType = validActions.has(parsed.actionType || '')
    ? (parsed.actionType as AIChatResponsePayload['actionType'])
    : 'none';

  return {
    reply: parsed.reply?.trim() || 'Maaf, RelokaAI belum dapat memproses pertanyaan tersebut.',
    actionType,
  };
}

export interface AIScanRoomResult {
  recommendedFleet: FleetId;
  totalVolumeM3: number;
  totalWeightKg: number;
  aiSummary: string;
  quantities: Record<string, number>;
  cargoChips: string[];
  detections: AIDetectedObject[];
}

export async function analyzeRoomWithAI(params: {
  imageBase64: string;
  mimeType: string;
  roomLabel?: string;
}): Promise<AIScanRoomResult> {
  const ai = getGeminiClient();

  const promptText =
    `Analisis foto kamar/ruangan pindahan di Malang ini${params.roomLabel ? ` (konteks: ${params.roomLabel})` : ''}. ` +
    'Deteksi barang-barang utama yang perlu dipindahkan (misalnya kasur, meja belajar/kerja, kardus, koper, rak buku, kulkas, lemari, mesin cuci, springbed). ' +
    'Untuk setiap objek yang terdeteksi, perkirakan bounding box dalam persentase koordinat gambar (left 2..80, top 5..75, width 10..45, height 12..55), tingkat keyakinan (75..99), estimasi volume total dalam m3, dan estimasi berat dalam kg. ' +
    'Tentukan juga rekomendasi armada terbaik RELOKA: "motor_box" (<=0.25m3 & <=50kg tanpa perabot besar), "blind_van" (<=3.4m3 & <=500kg, aman dari hujan, tanpa lemari/kulkas tinggi), "pickup_bak" (<=5.4m3 & <=1000kg atau ada kulkas/lemari/mesin cuci/springbed), atau "truk_engkel" (>5.4m3). ' +
    'Isi quantityKeys menggunakan ID item yang cocok dari daftar berikut jika terdeteksi: kardus_sedang, koper_besar, kasur_lipat, meja_belajar, rak_buku, springbed, kulkas, lemari, mesin_cuci. ' +
    'Isi cargoChips dari daftar berikut yang relevan: Kasur, Lemari, Kulkas, Kardus Pakaian, Meja Kerja, Rak Buku, Dispenser & Galon, Monitor / PC.';

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: params.mimeType || 'image/jpeg',
            data: params.imageBase64,
          },
        },
        { text: promptText },
      ],
    },
    config: {
      systemInstruction:
        'Kamu adalah mesin Computer Vision RelokaAI untuk estimasi volume pindahan di Malang. Berikan hasil akurat berbasis gambar dalam format JSON terstruktur dan Bahasa Indonesia.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendedFleet: {
            type: Type.STRING,
            description: 'Salah satu dari: motor_box, blind_van, pickup_bak, truk_engkel',
          },
          totalVolumeM3: { type: Type.NUMBER },
          totalWeightKg: { type: Type.INTEGER },
          aiSummary: {
            type: Type.STRING,
            description: 'Ringkasan 1-2 kalimat alasan rekomendasi armada dalam Bahasa Indonesia.',
          },
          cargoChips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          quantityItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                itemId: { type: Type.STRING },
                qty: { type: Type.INTEGER },
              },
              required: ['itemId', 'qty'],
            },
          },
          detections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                confidence: { type: Type.INTEGER },
                qtyLabel: { type: Type.STRING },
                volumeM3: { type: Type.NUMBER },
                weightKg: { type: Type.INTEGER },
                left: { type: Type.INTEGER },
                top: { type: Type.INTEGER },
                width: { type: Type.INTEGER },
                height: { type: Type.INTEGER },
              },
              required: [
                'id',
                'label',
                'confidence',
                'qtyLabel',
                'volumeM3',
                'weightKg',
                'left',
                'top',
                'width',
                'height',
              ],
            },
          },
        },
        required: [
          'recommendedFleet',
          'totalVolumeM3',
          'totalWeightKg',
          'aiSummary',
          'cargoChips',
          'quantityItems',
          'detections',
        ],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const raw = (response.text ?? '{}').trim();
  const parsed = JSON.parse(raw) as {
    recommendedFleet?: string;
    totalVolumeM3?: number;
    totalWeightKg?: number;
    aiSummary?: string;
    cargoChips?: string[];
    quantityItems?: { itemId: string; qty: number }[];
    detections?: Array<{
      id: string;
      label: string;
      confidence: number;
      qtyLabel: string;
      volumeM3: number;
      weightKg: number;
      left: number;
      top: number;
      width: number;
      height: number;
    }>;
  };

  const validFleets: FleetId[] = ['motor_box', 'blind_van', 'pickup_bak', 'truk_engkel'];
  const recommendedFleet: FleetId = validFleets.includes(parsed.recommendedFleet as FleetId)
    ? (parsed.recommendedFleet as FleetId)
    : 'blind_van';

  const validItemIds = new Set([
    'kardus_sedang',
    'koper_besar',
    'kasur_lipat',
    'meja_belajar',
    'rak_buku',
    'springbed',
    'kulkas',
    'lemari',
    'mesin_cuci',
  ]);
  const quantities: Record<string, number> = {};
  for (const qi of parsed.quantityItems || []) {
    if (validItemIds.has(qi.itemId) && qi.qty > 0) {
      quantities[qi.itemId] = qi.qty;
    }
  }

  const detections: AIDetectedObject[] = (parsed.detections || []).slice(0, 6).map((d, idx) => ({
    id: d.id || `det-${idx + 1}`,
    label: d.label || 'Barang Pindahan',
    confidence: Math.min(99, Math.max(70, Math.round(d.confidence || 92))),
    qtyLabel: d.qtyLabel || '1x',
    volumeM3: Number((d.volumeM3 || 0.25).toFixed(2)),
    weightKg: Math.max(2, Math.round(d.weightKg || 15)),
    box: {
      left: Math.min(82, Math.max(2, Math.round(d.left ?? 10 + idx * 14))),
      top: Math.min(72, Math.max(8, Math.round(d.top ?? 25 + idx * 8))),
      width: Math.min(45, Math.max(12, Math.round(d.width ?? 22))),
      height: Math.min(55, Math.max(14, Math.round(d.height ?? 28))),
    },
  }));

  return {
    recommendedFleet,
    totalVolumeM3: Number((parsed.totalVolumeM3 || 1.1).toFixed(2)),
    totalWeightKg: Math.max(5, Math.round(parsed.totalWeightKg || 65)),
    aiSummary:
      parsed.aiSummary ||
      'RelokaAI menganalisis foto ruangan dan merekomendasikan armada optimal sesuai dimensi barang.',
    quantities,
    cargoChips: Array.isArray(parsed.cargoChips) && parsed.cargoChips.length > 0
      ? parsed.cargoChips
      : ['Kardus Pakaian', 'Kasur'],
    detections,
  };
}

export async function predictRouteWithAI(params: {
  pickupName: string;
  pickupArea: string;
  dropoffName: string;
  dropoffArea: string;
  distanceKm: number;
  durationMin: number;
}): Promise<AIRouteInsight> {
  const ai = getGeminiClient();

  const prompt =
    `Berikan prediksi kondisi lalu lintas, cuaca lokal Malang Raya, dan rekomendasi armada untuk rute pindahan berikut:\n` +
    `- Titik Jemput: ${params.pickupName} (${params.pickupArea})\n` +
    `- Titik Tujuan: ${params.dropoffName} (${params.dropoffArea})\n` +
    `- Jarak: ${params.distanceKm} km, Estimasi durasi normal: ${params.durationMin} menit.\n` +
    `Pertimbangkan karakteristik jalan Malang (misal macet sore Jl. Soekarno-Hatta / MT Haryono / Blimbing / Tlogomas, potensi hujan lokal sore hari di Malang, dan keamanan barang).`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'Kamu adalah sistem prediksi rute & cuaca RelokaAI di Kota Malang. Berikan insight ringkas, realistis, dan membantu dalam Bahasa Indonesia.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: {
            type: Type.STRING,
            description: 'Ringkasan 1-2 kalimat diawali "Prediksi AI: ..."',
          },
          trafficNote: { type: Type.STRING },
          weatherNote: { type: Type.STRING },
          recommendedFleet: {
            type: Type.STRING,
            description: 'Salah satu: motor_box, blind_van, pickup_bak, truk_engkel',
          },
          recommendedSchedule: {
            type: Type.STRING,
            description: 'Salah satu: Hari Ini · 16:00 WIB, Besok · 09:00 WIB, Besok · 14:00 WIB, Sabtu · 08:30 WIB',
          },
          riskLevel: {
            type: Type.STRING,
            description: 'Salah satu: Rendah, Sedang, Padat',
          },
        },
        required: [
          'headline',
          'trafficNote',
          'weatherNote',
          'recommendedFleet',
          'recommendedSchedule',
          'riskLevel',
        ],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const raw = (response.text ?? '{}').trim();
  const parsed = JSON.parse(raw) as Partial<AIRouteInsight>;

  const validFleets: FleetId[] = ['motor_box', 'blind_van', 'pickup_bak', 'truk_engkel'];
  const validRisks = new Set(['Rendah', 'Sedang', 'Padat']);

  return {
    headline:
      parsed.headline ||
      `Prediksi AI: Rute ${params.pickupName} menuju ${params.dropoffName} (${params.distanceKm} km) disarankan berangkat pagi agar terhindar dari hujan sore.`,
    trafficNote: parsed.trafficNote || 'Lalu lintas relatif lancar di pagi hingga siang hari.',
    weatherNote: parsed.weatherNote || 'Berawan sejuk khas Malang · potensi gerimis sore hari.',
    recommendedFleet: validFleets.includes(parsed.recommendedFleet as FleetId)
      ? (parsed.recommendedFleet as FleetId)
      : 'blind_van',
    recommendedSchedule: parsed.recommendedSchedule || 'Besok · 09:00 WIB',
    riskLevel: validRisks.has(parsed.riskLevel || '')
      ? (parsed.riskLevel as AIRouteInsight['riskLevel'])
      : 'Sedang',
  };
}
