# Laundry Rumahan

Aplikasi web manajemen laundry rumahan untuk Capstone Project Teknik Informatika Universitas Muhammadiyah Tangerang.

## Deskripsi

**Laundry Rumahan** adalah sistem informasi manajemen laundry berbasis web yang dirancang untuk memudahkan pengelolaan usaha laundry skala rumahan. Aplikasi ini memiliki sistem multi-user dengan role pemilik dan pekerja, serta dilengkapi fitur tracking status cucian, manajemen pelanggan, laporan keuangan, dan integrasi WhatsApp.

## Fitur Utama

### 🔐 Autentikasi & Manajemen Pengguna
- Login dengan PIN (4-8 digit) yang di-hash menggunakan SHA-256
- Dua role: Pemilik dan Pekerja
- Pemilik dapat menambah/menghapus akun pekerja
- Session management dengan localStorage

### 🧺 Manajemen Transaksi
- Tambah, ubah, dan hapus transaksi cucian
- Tracking status workflow: Antrian → Dicuci → Disetrika → Siap diambil → Selesai
- Filter transaksi berdasarkan status
- Pencarian berdasarkan nama pelanggan atau nomor nota
- Sistem penomoran otomatis (LD-0001, LD-0002, dst.)
- Deadline tracking dengan notifikasi terlambat
- Diskon per transaksi
- Status pembayaran (lunas/belum bayar)

### 👥 Data Pelanggan
- Database pelanggan otomatis dari transaksi
- Autocomplete nama pelanggan saat input transaksi baru
- Tracking jumlah transaksi dan total pembelanjaan per pelanggan
- Penyimpanan nomor WhatsApp

### 💬 Integrasi WhatsApp
- Kirim notifikasi status cucian via WhatsApp
- Template pesan otomatis dengan detail transaksi
- Tombol salin pesan untuk share manual

### 💰 Laporan Keuangan (Khusus Pemilik)
- Ringkasan harian di beranda
- Laporan periode: hari ini, 7 hari terakhir, bulan ini
- Metrik: pendapatan, pengeluaran, laba bersih, belum dibayar
- Statistik volume cucian (kiloan/satuan/meteran)
- Manajemen pengeluaran operasional

### ⚙️ Manajemen Layanan
- Kelola jenis layanan laundry (nama, harga, satuan, hari pengerjaan)
- Tiga jenis satuan: kilogram (kg), pieces (pcs), meter (m)
- Auto-calculate deadline berdasarkan hari pengerjaan
- Auto-calculate total harga

### 🎨 UI/UX
- Responsive mobile-first design (max-width: 480px)
- Dark mode support (auto & manual)
- Bottom navigation untuk kemudahan akses
- Safe area handling untuk notch/dynamic island
- Konfirmasi hapus double-click untuk mencegah kesalahan

## Teknologi

- **Frontend**: HTML5, CSS3 (dengan CSS Variables untuk theming), JavaScript (Vanilla ES6+)
- **Data Storage**: localStorage (browser-based)
- **Font**: Plus Jakarta Sans (Google Fonts)
- **Crypto**: Web Crypto API untuk hashing PIN

## Cara Menjalankan

### Persyaratan Sistem
- Browser modern (Chrome, Firefox, Safari, Edge) dengan dukungan:
  - localStorage
  - Web Crypto API
  - ES6+ JavaScript
  - CSS Grid & Flexbox

### Langkah Instalasi

1. **Clone atau download project** ini ke komputer Anda

2. **Buka file `index.html`** di browser dengan salah satu cara:
   - Double-click file `index.html`
   - Drag & drop file ke window browser
   - Klik kanan → Open with → pilih browser
   - Atau gunakan local server (opsional):
     ```bash
     # Menggunakan Python 3
     python -m http.server 8000
     
     # Menggunakan PHP
     php -S localhost:8000
     
     # Menggunakan Node.js (http-server)
     npx http-server -p 8000
     ```
     Kemudian buka `http://localhost:8000` di browser

3. **Setup akun pertama**:
   - Saat pertama kali dibuka, aplikasi akan meminta membuat akun pemilik
   - Isi nama outlet (contoh: Laundry Bu Sari)
   - Isi nama Anda
   - Buat PIN 4-8 digit
   - Konfirmasi PIN
   - Klik "Lanjut"

4. **Mulai menggunakan aplikasi**:
   - Tambah layanan laundry di menu Pengaturan (jika ingin ubah default)
   - Buat transaksi pertama dari tombol "Tambah Transaksi"
   - Track status cucian dari halaman Transaksi
   - Lihat laporan di menu Laporan (khusus pemilik)

### Login Berikutnya
- Pilih akun (Pemilik/Pekerja)
- Masukkan PIN
- Klik "Lanjut"

### Menambah Pekerja (Khusus Pemilik)
1. Masuk ke menu **Pengaturan**
2. Scroll ke bagian **Akun pekerja**
3. Isi nama pekerja
4. Buat PIN untuk pekerja
5. Konfirmasi dengan PIN pemilik
6. Klik "Simpan pekerja"

## Struktur File

```
loundry_rumahan/
│
├── index.html          # Struktur HTML aplikasi
├── style.css           # Styling dan theming (light/dark mode)
├── app.js              # Logika aplikasi dan data management
└── README.md           # Dokumentasi (file ini)
```

## Data Storage

Semua data disimpan di localStorage browser dengan key `laundry-rumahan-v1`. Data yang disimpan meliputi:
- Daftar pengguna (owner & workers) dengan PIN ter-hash
- Transaksi cucian
- Pengeluaran
- Layanan dan harga
- Pengaturan outlet

**⚠️ Perhatian**: 
- Data tersimpan lokal di browser, tidak akan hilang kecuali cache browser dibersihkan
- Jangan clear localStorage jika ingin data tetap tersimpan
- Untuk backup, bisa export dari DevTools → Application → Local Storage
- Data tidak tersinkronisasi antar device/browser

## Browser Support

- ✅ Chrome/Edge (v90+)
- ✅ Firefox (v88+)
- ✅ Safari (v14+)
- ✅ Opera (v76+)

## Layanan Default

Aplikasi dilengkapi dengan 6 layanan default:
1. Cuci + setrika (Rp 7.000/kg, 2 hari)
2. Cuci saja (Rp 5.000/kg, 2 hari)
3. Setrika saja (Rp 4.000/kg, 1 hari)
4. Express 1 hari (Rp 10.000/kg, 1 hari)
5. Bedcover/selimut (Rp 25.000/pcs, 3 hari)
6. Karpet (Rp 15.000/meter, 3 hari)

Pemilik dapat mengedit, menghapus, atau menambah layanan baru sesuai kebutuhan.

## Tips Penggunaan

### Untuk Pemilik
- Gunakan menu Laporan untuk tracking keuangan bulanan
- Catat semua pengeluaran operasional untuk analisis laba bersih yang akurat
- Review data pelanggan untuk program loyalitas
- Periksa deadline secara berkala dari beranda

### Untuk Pekerja
- Update status cucian secara real-time saat proses berjalan
- Gunakan fitur WhatsApp untuk notifikasi otomatis ke pelanggan
- Gunakan tombol "Cari Transaksi" untuk akses cepat

### Umum
- Manfaatkan autocomplete nama pelanggan untuk input lebih cepat
- Gunakan catatan untuk informasi khusus (contoh: "Pisahkan baju putih")
- Aktifkan dark mode otomatis untuk kenyamanan mata di malam hari

## Lisensi

Capstone Project - Teknik Informatika Universitas Muhammadiyah Tangerang

---

Dibuat dengan 🧺 untuk mempermudah pengelolaan laundry rumahan
