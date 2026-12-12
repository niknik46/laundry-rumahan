# 🚀 Quick Start Guide - Laundry Rumahan dengan Backend API

## ✅ Langkah-Langkah Menjalankan Aplikasi

### 1. Install Dependencies (Sudah Selesai ✓)

Dependencies sudah terinstall. Jika perlu reinstall:
```bash
npm install
```

### 2. Initialize Database (Sudah Selesai ✓)

Database SQLite sudah diinisialisasi dengan 6 layanan default. Jika perlu reset database:
```bash
npm run init-db
```

### 3. Jalankan Aplikasi

**Cara 1: Jalankan Backend + Frontend Bersamaan (Recommended)**
```bash
npm run dev
```

Ini akan menjalankan:
- Backend API di **http://localhost:3000**
- Frontend di **http://localhost:5173**

**Cara 2: Jalankan Backend Saja**
```bash
npm run server
```
Backend akan berjalan di http://localhost:3000  
Buka index.html secara manual atau via live server lain.

**Cara 3: Jalankan Frontend Saja**
```bash
npm run client
```
Frontend akan berjalan di http://localhost:5173  
(Backend harus sudah running di port 3000)

### 4. Akses Aplikasi

Buka browser dan kunjungi:
```
http://localhost:5173
```

### 5. First Time Setup

Pertama kali akan muncul form registrasi:
1. **Nama Outlet**: Contoh "Laundry Bu Sari"
2. **Nama Anda**: Nama pemilik
3. **PIN**: 4-8 digit angka (contoh: 1234)
4. **Ulangi PIN**: Konfirmasi PIN
5. Klik **Lanjut**

✅ Akun pemilik berhasil dibuat dan Anda akan otomatis login!

---

## 📱 Cara Menggunakan

### **Login Berikutnya**
1. Pilih akun dari dropdown
2. Masukkan PIN
3. Klik Lanjut

### **Menambah Transaksi**
1. Klik tombol "**＋ Tambah Transaksi**"
2. Isi data pelanggan
3. Pilih layanan
4. Masukkan berat/jumlah
5. Deadline otomatis terisi (bisa diubah)
6. Klik **Simpan**

### **Update Status Cucian**
1. Buka tab "**Transaksi**"
2. Klik tombol "**Pindah ke [Status Berikutnya]**"
3. Status akan update: Antrian → Dicuci → Disetrika → Siap Diambil → Selesai

### **Lihat Laporan (Pemilik)**
1. Buka tab "**Laporan**"
2. Pilih periode: Hari ini / 7 hari / Bulan ini
3. Lihat ringkasan pendapatan, pengeluaran, laba bersih

### **Tambah Pekerja (Pemilik)**
1. Buka tab "**Pengaturan**"
2. Scroll ke "**Akun pekerja**"
3. Isi nama dan PIN pekerja
4. Konfirmasi dengan PIN pemilik
5. Klik **Simpan pekerja**

---

## 🛑 Cara Menghentikan Server

Tekan **`Ctrl + C`** di terminal/command prompt

---

## 📁 Struktur Folder (Simplified)

```
loundry_rumahan/
│
├── server/              # Backend Node.js + Express
│   ├── database/        # SQLite database
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth & error handlers
│   └── utils/           # Helper functions
│
├── index.html           # Frontend HTML
├── style.css            # Frontend CSS
├── app.js               # Frontend JS (API version)
├── app-local.js         # Frontend JS (localStorage version - backup)
│
├── package.json         # Dependencies
├── .env                 # Configuration
│
└── README-API.md        # Full API documentation
```

---

## 🔧 Konfigurasi (.env)

File `.env` berisi konfigurasi server:

```env
PORT=3000
DATABASE_PATH=./server/database/laundry.db
JWT_SECRET=laundry-rumahan-secret-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

**⚠️ Untuk production, ganti JWT_SECRET dengan nilai yang aman!**

---

## 🐛 Troubleshooting

### Server tidak bisa start
```bash
# Cek apakah port 3000 atau 5173 sudah dipakai
# Ganti port di .env jika perlu
PORT=3001
```

### Frontend tidak bisa connect ke backend
```bash
# Check API_URL di app.js (line 2)
const API_URL = 'http://localhost:3000/api';

# Pastikan backend running di port 3000
npm run server
```

### Database error
```bash
# Reset database
npm run init-db

# Check file database ada di:
# server/database/laundry.db
```

### Dependencies error
```bash
# Delete node_modules dan reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

---

## 📊 Data Default

Setelah `npm run init-db`, database berisi:

**Outlet:**
- Nama: "Laundry Saya"

**Layanan (6):**
1. Cuci + setrika - Rp 7.000/kg - 2 hari
2. Cuci saja - Rp 5.000/kg - 2 hari
3. Setrika saja - Rp 4.000/kg - 1 hari
4. Express (1 hari) - Rp 10.000/kg - 1 hari
5. Bedcover / selimut - Rp 25.000/pcs - 3 hari
6. Karpet - Rp 15.000/m - 3 hari

---

## 🔐 Security Notes

### Authentication
- PIN di-hash dengan **bcrypt** (tidak disimpan plain text)
- **JWT** untuk access token (15 menit)
- **Refresh token** untuk session (7 hari)

### Storage
- Data disimpan di **SQLite database** (file: `server/database/laundry.db`)
- Bukan localStorage lagi, jadi data aman & persistent
- Bisa dibackup dengan copy file database

### Tokens
- Access token & refresh token disimpan di **localStorage client**
- Jika clear browser data, harus login ulang
- Token otomatis di-refresh saat expired

---

## 📡 API Testing

### Via Browser Console
```javascript
// Get access token dari localStorage
localStorage.getItem('accessToken')

// Test API
fetch('http://localhost:3000/api/transactions', {
  headers: {
    'Authorization': 'Bearer YOUR_ACCESS_TOKEN'
  }
})
.then(r => r.json())
.then(console.log)
```

### Via cURL
```bash
# Health check
curl http://localhost:3000/api/health

# Get services (public)
curl http://localhost:3000/api/services

# Get transactions (needs auth)
curl http://localhost:3000/api/transactions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 📚 Dokumentasi Lengkap

Untuk dokumentasi API lengkap, lihat:
- **README-API.md** - Full API documentation
- **PENGEMBANGAN.md** - Roadmap & improvement ideas

---

## 🎯 Next Steps

Setelah aplikasi berjalan, Anda bisa:

1. ✅ Test semua fitur aplikasi
2. ✅ Tambah beberapa transaksi dummy
3. ✅ Coba semua role (owner & worker)
4. ✅ Check laporan keuangan
5. ✅ Test API endpoints via Postman/cURL

**Untuk deployment production, lihat README-API.md bagian "Deployment"**

---

## 💡 Tips

### Development
- Gunakan `npm run dev` untuk auto-restart saat edit code
- Check console browser untuk error frontend
- Check terminal untuk error backend

### Production
- Ganti `JWT_SECRET` dengan nilai random yang aman
- Set `NODE_ENV=production`
- Deploy backend ke Railway/Heroku
- Deploy frontend ke Vercel/Netlify
- Gunakan PostgreSQL untuk production database

---

**Happy Coding! 🧺✨**

Jika ada pertanyaan, check:
1. README-API.md (dokumentasi teknis)
2. PENGEMBANGAN.md (roadmap)
3. Console error messages
