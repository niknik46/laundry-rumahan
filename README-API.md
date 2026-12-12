# Laundry Rumahan - Backend API Documentation

## 📁 Struktur Folder

```
loundry_rumahan/
│
├── server/                      # Backend (Node.js + Express)
│   ├── database/
│   │   ├── db.js               # Database connection
│   │   ├── init-db.js          # Database initialization script
│   │   ├── schema.sql          # Database schema
│   │   └── laundry.db          # SQLite database (generated)
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js  # JWT authentication middleware
│   │   └── error.middleware.js # Error handling middleware
│   │
│   ├── routes/
│   │   ├── auth.routes.js      # Authentication endpoints
│   │   ├── users.routes.js     # User management endpoints
│   │   ├── services.routes.js  # Service management endpoints
│   │   ├── customers.routes.js # Customer endpoints
│   │   ├── transactions.routes.js # Transaction endpoints
│   │   ├── expenses.routes.js  # Expense endpoints (owner)
│   │   ├── reports.routes.js   # Report endpoints (owner)
│   │   └── outlet.routes.js    # Outlet settings endpoints
│   │
│   ├── utils/
│   │   └── auth.js             # Authentication utilities (bcrypt, JWT)
│   │
│   ├── index.js                # Main server file
│   └── serve-client.js         # Frontend dev server
│
├── index.html                   # Frontend HTML
├── style.css                    # Frontend CSS
├── app.js                       # Frontend JS (dengan API calls)
├── app-local.js                 # Frontend JS lama (localStorage)
│
├── package.json                 # Dependencies & scripts
├── .env                         # Environment variables
├── .gitignore                   # Git ignore file
│
└── README-API.md                # Dokumentasi ini
```

---

## 🚀 Cara Menjalankan

### 1. Install Dependencies

```bash
npm install
```

### 2. Initialize Database

```bash
npm run init-db
```

Output:
```
🔧 Initializing database...
✅ Database initialized successfully!

📊 Table Status:
  - users: 0 records
  - outlet: 1 records
  - services: 6 records
  - customers: 0 records
  - transactions: 0 records
  - expenses: 0 records
```

### 3. Jalankan Development Server

```bash
npm run dev
```

Ini akan menjalankan 2 server secara bersamaan:
- **Backend API**: `http://localhost:3000`
- **Frontend**: `http://localhost:5173`

### 4. Buka Aplikasi

Buka browser dan akses: **http://localhost:5173**

---

## 🔧 Available Scripts

| Command | Deskripsi |
|---------|-----------|
| `npm run dev` | Jalankan backend + frontend secara bersamaan |
| `npm run server` | Jalankan backend saja (port 3000) |
| `npm run client` | Jalankan frontend saja (port 5173) |
| `npm start` | Jalankan backend production mode |
| `npm run init-db` | Initialize/reset database |

---

## 🗄️ Database Schema

### Tables

#### **users**
Menyimpan data pengguna (pemilik & pekerja)

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Primary key (u + timestamp) |
| name | TEXT | Nama user |
| role | TEXT | 'owner' atau 'worker' |
| pin_hash | TEXT | PIN yang di-hash dengan bcrypt |
| created_at | DATETIME | Timestamp pembuatan |
| updated_at | DATETIME | Timestamp update terakhir |

#### **outlet**
Menyimpan informasi outlet (single row)

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Always 1 |
| name | TEXT | Nama outlet |
| created_at | DATETIME | Timestamp pembuatan |
| updated_at | DATETIME | Timestamp update terakhir |

#### **services**
Menyimpan jenis layanan laundry

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto increment primary key |
| name | TEXT | Nama layanan |
| price | INTEGER | Harga per unit |
| unit | TEXT | Satuan: 'kg', 'pcs', atau 'm' |
| duration_days | INTEGER | Lama pengerjaan (hari) |
| created_at | DATETIME | Timestamp pembuatan |
| updated_at | DATETIME | Timestamp update terakhir |

#### **customers**
Menyimpan data pelanggan

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto increment primary key |
| name | TEXT | Nama pelanggan |
| phone | TEXT | Nomor WhatsApp (optional) |
| created_at | DATETIME | Timestamp pembuatan |
| updated_at | DATETIME | Timestamp update terakhir |

#### **transactions**
Menyimpan transaksi cucian

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto increment primary key |
| invoice_no | TEXT | Nomor nota (LD-0001, LD-0002, ...) |
| customer_id | INTEGER | Foreign key ke customers |
| customer_name | TEXT | Nama pelanggan (denormalized) |
| customer_phone | TEXT | No. HP pelanggan (denormalized) |
| service_name | TEXT | Nama layanan (denormalized) |
| service_unit | TEXT | Satuan layanan |
| qty | REAL | Jumlah/berat |
| discount | INTEGER | Diskon (Rp) |
| total | INTEGER | Total harga |
| status | INTEGER | 0=Antrian, 1=Dicuci, 2=Disetrika, 3=Siap, 4=Selesai |
| paid | INTEGER | 0=Belum bayar, 1=Lunas |
| notes | TEXT | Catatan |
| deadline | DATETIME | Deadline pengerjaan |
| created_by | TEXT | Nama user yang buat transaksi |
| created_at | DATETIME | Timestamp pembuatan |
| updated_at | DATETIME | Timestamp update terakhir |

#### **expenses**
Menyimpan pengeluaran operasional

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto increment primary key |
| description | TEXT | Keterangan pengeluaran |
| amount | INTEGER | Nominal (Rp) |
| date | DATETIME | Tanggal pengeluaran |
| created_by | TEXT | Nama user yang input |
| created_at | DATETIME | Timestamp pembuatan |
| updated_at | DATETIME | Timestamp update terakhir |

#### **sessions**
Menyimpan refresh token untuk JWT

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto increment primary key |
| user_id | TEXT | Foreign key ke users |
| refresh_token | TEXT | Refresh token (JWT) |
| expires_at | DATETIME | Waktu kadaluarsa |
| created_at | DATETIME | Timestamp pembuatan |

---

## 🔐 Authentication Flow

### 1. Register (First Time)
```
POST /api/auth/register
Body: { name, pin, outletName }
Response: { user, accessToken, refreshToken }
```

### 2. Login
```
POST /api/auth/login
Body: { userId, pin }
Response: { user, accessToken, refreshToken }
```

### 3. Access Protected Routes
```
Headers: { Authorization: "Bearer <accessToken>" }
```

### 4. Refresh Token
```
POST /api/auth/refresh
Body: { refreshToken }
Response: { accessToken }
```

Frontend akan otomatis refresh token jika response 401.

### 5. Logout
```
POST /api/auth/logout
Headers: { Authorization: "Bearer <accessToken>" }
Body: { refreshToken }
```

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register owner pertama |
| POST | `/api/auth/login` | No | Login user |
| POST | `/api/auth/refresh` | No | Refresh access token |
| POST | `/api/auth/logout` | Yes | Logout & invalidate token |
| PUT | `/api/auth/change-pin` | Yes | Ganti PIN sendiri |
| GET | `/api/auth/me` | Yes | Get current user info |

### Users (Owner Only)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | Owner | List all users |
| POST | `/api/users` | Owner | Create worker |
| PUT | `/api/users/:id` | Owner | Update worker PIN |
| DELETE | `/api/users/:id` | Owner | Delete worker |

### Services

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/services` | No | List all services |
| POST | `/api/services` | Owner | Create service |
| PUT | `/api/services/:id` | Owner | Update service |
| DELETE | `/api/services/:id` | Owner | Delete service |

### Customers

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/customers` | Yes | List customers with stats |
| GET | `/api/customers/:id` | Yes | Customer detail + history |

### Transactions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/transactions` | Yes | List transactions (with filters) |
| GET | `/api/transactions/stats` | Yes | Get status counts |
| GET | `/api/transactions/:id` | Yes | Get single transaction |
| POST | `/api/transactions` | Yes | Create transaction |
| PUT | `/api/transactions/:id` | Yes | Update transaction |
| PATCH | `/api/transactions/:id/status` | Yes | Update status only |
| PATCH | `/api/transactions/:id/payment` | Yes | Mark as paid/unpaid |
| DELETE | `/api/transactions/:id` | Owner | Delete transaction |

**Query Parameters untuk GET /api/transactions:**
- `status`: Filter by status (0, 1, 2, 3, 4, 'proc', 'late', 'all')
- `paid`: Filter by payment (true/false)
- `search`: Search by name or invoice
- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `limit`: Pagination limit (default 100)
- `offset`: Pagination offset (default 0)

### Expenses (Owner Only)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/expenses` | Owner | List expenses (with filters) |
| POST | `/api/expenses` | Owner | Create expense |
| PUT | `/api/expenses/:id` | Owner | Update expense |
| DELETE | `/api/expenses/:id` | Owner | Delete expense |

**Query Parameters:**
- `from_date`: Filter from date
- `to_date`: Filter to date
- `limit`: Pagination limit
- `offset`: Pagination offset

### Reports (Owner Only)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/reports/dashboard` | Owner | Today's summary |
| GET | `/api/reports/financial` | Owner | Financial report by period |
| GET | `/api/reports/transactions` | Owner | Transaction analysis |

**Query Parameters:**
- `period`: 'today', 'week', 'month', 'year'

### Outlet

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/outlet` | No | Get outlet info |
| PUT | `/api/outlet` | Owner | Update outlet info |

---

## 🔒 Security Features

### 1. **Password Hashing**
- PIN di-hash menggunakan **bcrypt** dengan salt rounds 10
- Tidak ada plain text PIN yang disimpan

### 2. **JWT Authentication**
- **Access Token**: Short-lived (15 minutes)
- **Refresh Token**: Long-lived (7 days)
- Token disimpan di localStorage (client-side)

### 3. **Rate Limiting**
- Max 100 requests per 15 minutes per IP
- Mencegah brute force attack

### 4. **Helmet.js**
- Security headers otomatis (CSP, XSS Protection, etc.)

### 5. **CORS**
- Restricted to configured origin only

### 6. **Input Validation**
- Validasi di backend untuk semua input
- SQL injection prevention (parameterized queries via better-sqlite3)

### 7. **Role-Based Access Control**
- Middleware `authenticate` untuk verifikasi login
- Middleware `ownerOnly` untuk endpoint owner saja

---

## 🧪 Testing API

### Menggunakan cURL

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","pin":"1234","outletName":"Laundry Bu Sari"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"userId":"u1234567890","pin":"1234"}'
```

**Get Transactions (with token):**
```bash
curl http://localhost:3000/api/transactions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

### Menggunakan Postman/Insomnia

1. Import environment variables:
   - `API_URL`: http://localhost:3000/api
   - `ACCESS_TOKEN`: (akan diisi setelah login)

2. Test endpoints sesuai dokumentasi di atas

---

## 🔄 Migration dari localStorage

### Perbedaan Utama

| Fitur | localStorage (Old) | Backend API (New) |
|-------|-------------------|-------------------|
| Data Storage | Browser localStorage | SQLite database |
| Persistence | Per browser/device | Centralized server |
| Multi-device | ❌ | ✅ |
| Data Loss Risk | Tinggi (clear cache) | Rendah (database backup) |
| Scalability | Terbatas | Scalable |
| Security | Low (client-side) | High (server-side) |
| Authentication | PIN hash di client | JWT + bcrypt |

### Cara Migrasi Data

Jika Anda memiliki data lama di localStorage:

1. Buka aplikasi versi lama
2. Export data via DevTools Console:
```javascript
localStorage.getItem('laundry-rumahan-v1')
```
3. Simpan JSON output
4. Buat script migrasi (manual import via API)

**Note**: Versi baru akan mulai dengan database kosong. Data localStorage tidak otomatis ter-migrate.

---

## 🐛 Troubleshooting

### Error: "Cannot find module"
```bash
# Pastikan sudah install dependencies
npm install
```

### Error: "Port already in use"
```bash
# Ganti port di .env
PORT=3001
```

### Error: "Database locked"
```bash
# Restart server
# SQLite WAL mode sudah diaktifkan untuk prevent lock
```

### Frontend tidak bisa connect ke backend
```bash
# Check CORS_ORIGIN di .env
CORS_ORIGIN=http://localhost:5173

# Atau gunakan wildcard untuk development
CORS_ORIGIN=*
```

### Token expired terus-menerus
```bash
# Check JWT_SECRET di .env harus konsisten
# Jangan ganti JWT_SECRET saat ada user aktif
```

---

## 📚 Dependencies

### Production
- **express**: Web framework
- **cors**: CORS middleware
- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT authentication
- **better-sqlite3**: SQLite driver (synchronous, fast)
- **dotenv**: Environment variables
- **express-rate-limit**: Rate limiting
- **helmet**: Security headers
- **morgan**: HTTP request logger

### Development
- **nodemon**: Auto-restart server on changes
- **concurrently**: Run multiple commands

---

## 🚀 Next Steps / Improvements

### Short Term
- [ ] Add data validation library (Joi/Zod)
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Add unit tests (Jest)
- [ ] Add integration tests (Supertest)

### Medium Term
- [ ] Add WhatsApp auto-send integration
- [ ] Add export to Excel/PDF
- [ ] Add email notifications
- [ ] Add data backup/restore feature
- [ ] Add database migration system

### Long Term
- [ ] Deploy to production (Railway/Heroku)
- [ ] Add PostgreSQL support (production)
- [ ] Add Redis caching
- [ ] Add WebSocket for real-time updates
- [ ] PWA support (offline mode)

---

## 📞 Support

Jika ada pertanyaan atau issues:
1. Check troubleshooting section
2. Review error logs di console
3. Check database dengan SQLite viewer

---

**Happy Coding! 🧺✨**
