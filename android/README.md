# RELOKA Android (Kotlin + Jetpack Compose)

Folder `android/` ini berisi proyek Android Studio native berbasis **Kotlin** dan **Jetpack Compose (Material 3)** untuk aplikasi **RELOKA** (prioritas mahasiswa UNMER & wilayah Malang Raya).

## Cara Membuka di Android Studio
1. Buka **Android Studio** (versi Koala / Ladybug / Meerkat atau lebih baru).
2. Pilih **File > Open...** lalu arahkan ke folder `android/` di dalam repositori ini.
3. Tunggu proses **Gradle Sync** selesai (Android Studio akan mengunduh Gradle 8.9 dan dependensi Compose BOM secara otomatis).
4. Jalankan pada Emulator Android (API 24+) atau perangkat fisik dengan tombol **Run (Shift+F10)**.

## Struktur Modul Kotlin
- `model/RelokaModels.kt`: Model data lengkap (User, Mitra Driver, Layanan, Armada, RelokaAI, RelokaChain Escrow/Manifest, Web3 Wallet).
- `data/RelokaRepository.kt`: Data wilayah Malang (prioritas Kampus UNMER Bandulan/Dieng), promo (`UNMERHEMAT`, `MABAMALANG`), kalkulator volume, & helper hash.
- `viewmodel/RelokaViewModel.kt`: State management terpusat (`StateFlow`) untuk mode Pengguna & Mode Mitra Driver.
- `ui/theme/Theme.kt`: Tema Material 3 Mode Terang & Mode Gelap.
- `ui/screens/*`: Beranda, Kalkulator Volume, Booking 4 Langkah, Live Tracking + Bukti On-Chain & Berita Acara Digital, Pesanan, Chat, Profil + Web3 Wallet, Mode Mitra Driver, serta RelokaAI Scanner & Chat.
