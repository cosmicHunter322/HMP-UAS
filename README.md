# HMP-UAS Aplikasi SIMOBILE (Multi-Cabang & Offline-Ready)

Aplikasi **SIMOBILE** (Sistem Kasir Mobile Toko Makmur Jaya - Bu Marni) dikembangkan menggunakan **Ionic Angular**, **Capacitor**, **Dexie.js (IndexedDB)**, **Leaflet**, **Angular PWA (`@angular/service-worker`)**, serta backend **PHP & MySQL REST API**.

---

## Daftar Fitur yang Berhasil Diimplementasikan

### Fitur Lanjutan dari UTS
- **Dashboard Penjualan**: Ringkasan total produk, jumlah transaksi hari ini, produk terlaris, dan informasi cabang aktif.
- **Navigasi Tab Bawah & Menu Drawer**: Tab Dashboard, Produk, Transaksi, Cabang, dan Profil, serta drawer menu untuk Keranjang, Pengaturan, Tentang Aplikasi, dan Status Offline.
- **Daftar Produk & Pencarian Real-Time**: Pencarian berdasarkan nama atau kategori produk, badge stok, dan tombol tambah ke keranjang otomatis nonaktif jika stok `0`.
- **Keranjang Belanja & Checkout**: Perhitungan subtotal dan grand total otomatis dengan tombol `+`, `-`, dan hapus item.
- **Animasi Ionic (`AnimationController`)**: Animasi fade-in pada form Tambah Produk dan animasi skala pada avatar Profil.

### Fitur Wajib UAS
1. **Integrasi Web Service (REST API PHP + MySQL)**: Seluruh data produk, transaksi, autentikasi kasir, dan lokasi cabang terhubung ke REST API PHP (`api/*.php`) dengan indikator loading (`<ion-spinner>`) dan pesan error yang jelas.
2. **Penanganan Nested JSON**: Endpoint `transactions.php` dan `transaction_detail.php` mengembalikan struktur JSON bersarang (`customer` object + array `items` produk) yang dipetakan dengan interface TypeScript `Transaction`, `CustomerInfo`, dan `TransactionItemDetail`.
3. **CRUD Produk via API**: Fitur Tambah (`new_product.php`), Ubah (`update_product.php`), Hapus (`delete_product.php`), dan Detail (`product_detail.php`) tersimpan langsung ke database MySQL.
4. **Local Storage**: Menyimpan preferensi tema gelap/terang (`simobile_dark_mode`), cabang kasir aktif (`simobile_branch`), isi keranjang belanja (`simobile_cart`), dan sesi login (`app_username`, `app_fullname`).
5. **Capacitor Camera Handling**: Fitur ambil/upload foto produk langsung dari kamera kasir menggunakan `@capacitor/camera` + `@ionic/pwa-elements` serta endpoint `upload_image.php`, lengkap dengan penanganan jika pengguna menolak izin kamera.
6. **IndexedDB (Dexie.js) & Sinkronisasi Otomatis**: Menyimpan cache daftar produk di IndexedDB (`SimobileDatabase`) agar tetap tampil saat koneksi terputus, dan mengambil ulang data produk terbaru dari server secara otomatis ketika koneksi internet kembali online. Tambah/ubah/hapus produk dan checkout tetap membutuhkan koneksi internet.
7. **Progressive Web App (PWA)**: Dilengkapi `manifest.webmanifest`, ikon aplikasi berbagai ukuran (`72x72` s/d `512x512`), **Splash Screen** (layar pembuka saat launch + konfigurasi manifest), Service Worker (`ngsw-config.json`), serta halaman fallback offline (`/offline` dan `public/offline.html`).
8. **Peta Cabang dengan Leaflet**: Menampilkan 3 lokasi cabang Toko Makmur Jaya di Surabaya pada peta interaktif Leaflet dengan marker yang dapat diklik untuk menampilkan popup info cabang (nama, alamat, jam operasional, telepon) serta pelacakan lokasi pengguna.

---

## Setup Backend REST API (PHP & MySQL)

### 1. Menggunakan XAMPP (Lokal)
1. Pastikan **Apache** dan **MySQL** di XAMPP sudah berjalan.
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`) dan impor file `api/database.sql` (akan otomatis membuat database `simobile_db`, tabel, dan data awal).
3. Salin **isi** folder `api/` ke dalam `C:\xampp\htdocs\hybrid\simobile\`, lalu cek `http://localhost/hybrid/simobile/products.php` (harus menampilkan JSON produk).
4. Pastikan konfigurasi di `src/environments/environment.ts` dan `src/environments/environment.prod.ts` mengarah ke:
   ```ts
   apiUrl: 'http://localhost/hybrid/simobile/'
   ```

### 2. Menggunakan Hosting `ubaya.cloud` (Opsional)
1. Upload isi folder `api/` ke `/var/www/html/hybrid/[NRP]/simobile/` dan pastikan folder `images/` memiliki izin tulis (`chmod 777`).
2. Impor tabel dari `api/database.sql` ke database `hybrid_[NRP]` melalui `http://ubaya.cloud/phpmyadmin` (abaikan 2 baris `CREATE DATABASE` / `USE simobile_db`).
3. Sesuaikan kredensial MySQL di `api/koneksi.php` dan ubah `apiUrl` di `src/environments/environment.ts` & `environment.prod.ts`.

### 3. Menjalankan di HP
`localhost` di HP berarti HP itu sendiri, jadi API di laptop tidak akan terjangkau. Kamera dan Service Worker juga hanya aktif di `https://` (atau `localhost`). Untuk mencoba di HP:
1. Upload backend ke hosting HTTPS (langkah 2), lalu isi `apiUrl` di `environment.prod.ts` dengan alamat hosting tersebut.
2. Build dengan `--base-href` sesuai folder tujuan, lalu upload isi folder `www/`:
   ```bash
   npm run build -- --base-href /hybrid/[NRP]/simobile-app/
   ```

### Daftar Endpoint API
| Endpoint | Method | Keterangan |
|---|---|---|
| `login.php` | POST | Autentikasi user (`username`, `password`) |
| `products.php` | GET | Daftar semua produk (mendukung `?search=`) |
| `product_detail.php` | GET | Detail produk berdasarkan `?id=` |
| `new_product.php` | POST | Tambah produk baru ke MySQL |
| `update_product.php` | POST | Perbarui data produk |
| `delete_product.php` | POST | Hapus produk |
| `upload_image.php` | POST | Upload foto base64 dari Capacitor Camera |
| `transactions.php` | GET | Riwayat transaksi (Nested JSON: `customer` + `items[]`) |
| `transaction_detail.php` | GET | Detail transaksi berdasarkan `?id=` (Nested JSON) |
| `new_transaction.php` | POST | Simpan transaksi baru & kurangi stok otomatis |
| `branches.php` | GET | Daftar cabang toko beserta koordinat & jam operasional |

### Akun Login Demo
| Username | Password | Peran |
|---|---|---|
| `marni` | `123456` | Pemilik (Owner) |
| `kasir1` | `123456` | Kasir Cabang 1 |
| `admin` | `123456` | Admin |

---

## Panduan Instalasi & Menjalankan Frontend

Kebutuhan: **Node.js 22.22.3+ atau 24.15+**, **Git**, dan **XAMPP** (PHP 8 & MySQL).

```bash
# 1. Clone repository
git clone https://github.com/cosmicHunter322/HMP-UAS.git
cd HMP-UAS

# 2. Install dependencies
npm install --force

# 3. Jalankan mode development
ionic serve
```

---

## Panduan Build PWA & Pengujian Mode Offline

Service Worker PWA hanya aktif pada build produksi:

```powershell
# Build produksi PWA ke folder www/
npm run build

# Jalankan folder www/ menggunakan PHP bawaan XAMPP (Apache & MySQL tetap menyala untuk API)
C:\xampp\php\php.exe -S localhost:8200 -t www
```

Buka `http://localhost:8200` di browser:
1. Cek menu **Application -> Manifest** & **Service Workers** di DevTools untuk memastikan PWA aktif dan ikon Install tersedia.
2. Muat halaman **Produk** saat online agar daftar produk tersimpan di **IndexedDB (`SimobileDatabase`)**.
3. Matikan koneksi internet (atau aktifkan **Offline** pada DevTools -> Network): halaman **Produk** tetap menampilkan data dari IndexedDB, halaman `/offline` dapat diakses, dan saat koneksi dinyalakan kembali aplikasi otomatis melakukan sinkronisasi data.
