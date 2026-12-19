# LUMIÈRE — Artisan Patisserie E-commerce

Aplikasi web e-commerce toko kue berbasis **Laravel 13**, **Inertia.js**, **React + TypeScript**, dan **Tailwind CSS v4** dengan model produk **satu kue, banyak varian ukuran** (*product variants*, bukan duplikasi kartu produk).

## Fitur Terimplementasi (P0 + Akun & Dashboard P1)

- **Katalog & Produk Berbasis Varian**: Satu kartu per produk induk dengan harga *Mulai dari* yang dihitung dari varian aktif yang tersedia di server; halaman detail dinamis untuk memilih ukuran (`XS`/`S`/`M`/`L`/`XL`), diameter, estimasi porsi, ketersediaan stok, ucapan kue opsional, serta subtotal langsung.
- **Keranjang Belanja Server-Validated**: Item diidentifikasi per `variant_id` dan kunci personalisasi, mendukung penggabungan varian identik, pemisahan ukuran berbeda, validasi stok real-time, serta alur konfirmasi ulang bila harga berubah sebelum checkout.
- **Checkout & Integritas Inventori**: Mendukung *guest checkout* maupun pelanggan terdaftar, validasi terpisah untuk *Pickup* vs *Delivery*, slot produksi untuk produk *Made to Order*, *checkout idempotency key*, dan reservasi stok atomik (`lockForUpdate`) dengan masa kedaluwarsa (`lumiere:release-expired-reservations`).
- **Pembayaran & Webhook**: Endpoint `POST /payments/webhook` dengan verifikasi signature HMAC (`X-Lumiere-Signature`), deduplikasi event di tabel `payment_events`, konsumsi stok atomik saat `paid`, pelepasan reservasi saat `failed`/`expired`, dan penandaan `needs_reconciliation` untuk pembayaran terlambat tanpa stok.
- **Kontrol Akses Pesanan**: Halaman status pesanan memisahkan status pembayaran dan *fulfillment*, dan dilindungi `OrderPolicy` (pemilik akun, admin, atau *guest access token*).
- **Panel Admin (`/admin`)**: Dilindungi middleware role `admin`; tersedia ringkasan metrik nyata (omzet lunas, stok rendah, varian terlaris), CRUD kategori, CRUD produk + upload foto + editor varian ukuran dinamis (termasuk arsip varian historis), serta transisi status pesanan sesuai *state machine*.

## Persyaratan & Instalasi Lokal

- PHP >= 8.3 (dengan ekstensi `pdo_sqlite` atau `pdo_mysql`, `gd`, `mbstring`, `openssl`)
- Composer 2.x
- Node.js >= 20 & npm

```powershell
cd TokoKue-Lumiere
composer install
npm install
php artisan key:generate
php artisan storage:link
php artisan migrate:fresh --seed
npm run build
php artisan serve
```

### Konfigurasi `.env`

Default `.env` menggunakan SQLite (`DB_CONNECTION=sqlite`) agar langsung berjalan. Untuk beralih ke MySQL 8:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tokokue_lumiere
DB_USERNAME=root
DB_PASSWORD=

LUMIERE_PAYMENT_MODE=demo_sandbox
LUMIERE_WEBHOOK_SECRET=ganti-dengan-secret-produksi
```

### Penjadwalan Pelepasan Reservasi Kedaluwarsa

Perintah `lumiere:release-expired-reservations` sudah dijadwalkan setiap 5 menit di `routes/console.php`. Untuk menjalankannya di server atau lokal:

```powershell
php artisan schedule:work
```

## Akun Demo

- **Admin**: `admin@lumiere.demo` / `password`
- **Pelanggan**: `pelanggan@lumiere.demo` / `password`

## Status Real vs Demo / Belum Diimplementasi (P1)

- **Sudah nyata di server**: Katalog varian, keranjang database + cookie guest HttpOnly, reservasi stok/slot atomik, verifikasi webhook HMAC + deduplikasi, RBAC admin, upload gambar lokal, dan suite pengujian otomatis PHPUnit.
- **Mode demo**: Gerbang pembayaran berjalan pada mode `demo_sandbox` (`LUMIERE_PAYMENT_MODE=demo_sandbox`) yang mengirim payload webhook HMAC ke `PaymentWebhookService` dari halaman status pesanan; alamat toko, kontak, dan foto produk adalah aset demo.
- **Di luar cakupan / P1 lanjutan**: Integrasi provider pembayaran produksi (Midtrans/Xendit), voucher promo (`F12`), serta notifikasi Email/WhatsApp (`F13`).

## Pengujian & Verifikasi

```powershell
npx tsc --noEmit
npm run build
php artisan test
php vendor/bin/pint --test
```
