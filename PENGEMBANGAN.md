# Daftar Status dan Usulan Pengembangan

> **CATATAN**: Dokumen ini berisi status implementasi saat ini dan usulan pengembangan berikutnya untuk memenuhi persyaratan Capstone Project.

> **UPDATE (Latest)**: Backend telah dimigrasikan ke Node.js + Express + SQLite. Lihat status terkini di bawah.

---

## 📈 Progress Summary

### ✅ **Yang Sudah Selesai** (Tahap 1 - Backend Foundation)
- Backend Node.js + Express.js dengan 33 REST API endpoints
- SQLite database dengan 8 tables (users, outlet, services, customers, transactions, expenses, sessions, indexes)
- JWT authentication (access + refresh token)
- bcrypt untuk PIN hashing
- Role-Based Access Control (owner vs worker)
- Rate limiting & security headers (Helmet.js)
- Error handling middleware
- CORS configuration
- Frontend integration dengan API
- Technical documentation (README-API.md, QUICK-START.md)

### ⏳ **Yang Sedang Dikerjakan** (Tahap 2 - Testing & Deployment)
- Unit testing dengan Jest (target: 70% coverage)
- Integration testing dengan Supertest
- API documentation dengan Swagger/OpenAPI
- Deployment ke production (Railway + Vercel)

### 📋 **Yang Belum Dikerjakan** (Tahap 3-4)
- E2E testing dengan Cypress
- CI/CD pipeline dengan GitHub Actions
- Advanced features (WhatsApp auto-send, export Excel/PDF)
- User documentation
- Capstone documentation (proposal, diagrams, testing report)

**Progress**: ~40% complete (Backend selesai, perlu testing & deployment)

---

## ✅ Status Implementasi Berdasarkan Pedoman Capstone

### 1. **Backend & Database** ✅
**Status**: **SELESAI** ✅

**Yang Sudah Dikerjakan**:
✅ Backend Node.js + Express.js  
✅ SQLite database dengan 8 tables (users, outlet, services, customers, transactions, expenses, sessions, indexes)  
✅ Database schema lengkap dengan foreign keys & indexes (`server/database/schema.sql`)  
✅ Database wrapper dengan promise support (`server/database/db.js`)  
✅ Database initialization script (`server/database/init-db.js`)  
✅ Server-side business logic  
✅ Modular routing structure (8 route files di `server/routes/`)  
✅ Centralized data storage - mendukung multi-device  
✅ Data persistence dengan database file  

**Bukti Implementasi**:
- File: `server/database/db.js`, `schema.sql`, `init-db.js`
- Database: `server/database/laundry.db` (auto-generated)
- Tables: users, outlet, services, customers, transactions, expenses, sessions
- Middleware: `server/middleware/auth.middleware.js`, `error.middleware.js`

**Catatan**:
- Database menggunakan SQLite (file-based, cocok untuk small-to-medium scale)
- Sudah ada migration path ke PostgreSQL jika diperlukan untuk production
- WAL mode enabled untuk better concurrency

---

### 2. **REST API** ✅
**Status**: **SELESAI** ✅

**Yang Sudah Dikerjakan**:
✅ RESTful API dengan 33 endpoints  
✅ Versioning structure siap (saat ini langsung di /api)  
✅ Consistent HTTP methods (GET, POST, PUT, PATCH, DELETE)  
✅ JSON response format standar dengan success/error handling  
✅ Query parameters untuk filtering, pagination, searching  
✅ Proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)  

**Endpoint Summary** (33 endpoints):
- **Authentication** (6): register, login, refresh, logout, change-pin, me
- **Users** (4): list, create worker, update PIN, delete worker
- **Services** (4): list, create, update, delete
- **Customers** (2): list with stats, get detail + history
- **Transactions** (8): list, stats, get, create, update, update status, mark paid, delete
- **Expenses** (4): list, create, update, delete
- **Reports** (3): dashboard, financial report, transaction analysis
- **Outlet** (2): get info, update

**Bukti Implementasi**:
- Files: `server/routes/*.routes.js` (8 files)
- Main server: `server/index.js`
- Request body validation, error responses, pagination support

**Fitur API**:
- Filtering: `?status=0`, `?paid=true`, `?search=keyword`
- Pagination: `?limit=100&offset=0`
- Date range: `?from_date=2024-01-01&to_date=2024-12-31`
- Aggregation: Stats, summaries, grouping

**Yang Perlu Ditambahkan**:
- API Documentation dengan Swagger/OpenAPI (prioritas tinggi)
- API versioning explicit di URL (`/api/v1/`)
- Request validation library (Joi/Zod)

---

### 3. **Autentikasi & Otorisasi** ✅
**Status**: **SELESAI** ✅

**Yang Sudah Dikerjakan**:
✅ JWT (JSON Web Token) implementation  
✅ Access token (short-lived: 15 min)  
✅ Refresh token (long-lived: 7 days)  
✅ bcrypt untuk PIN hashing (salt rounds: 10)  
✅ Token storage di sessions table  
✅ Middleware `authenticate` untuk verifikasi token  
✅ Middleware `ownerOnly` untuk RBAC  
✅ Role-based access control (owner vs worker)  
✅ Rate limiting (100 req/15 min per IP)  
✅ Security headers dengan Helmet.js  
✅ CORS configuration  
✅ Token auto-refresh di frontend  

**Bukti Implementasi**:
- Files: `server/utils/auth.js`, `server/middleware/auth.middleware.js`
- Routes: `server/routes/auth.routes.js`
- Dependencies: bcrypt, jsonwebtoken, express-rate-limit, helmet (di `package.json`)
- Frontend: Token refresh logic di `app.js`

**Security Features**:
- PIN never stored plain text (bcrypt hashed)
- JWT secret dari environment variable
- Token blacklist via sessions table on logout
- Protection dari brute force (rate limiting)
- SQL injection prevention (parameterized queries)

**Yang Perlu Ditambahkan**:
- Account lockout after failed attempts (prioritas sedang)
- 2FA/OTP (optional, prioritas rendah)
- Password recovery mechanism (prioritas sedang)
- Audit log table untuk track login activity (prioritas sedang)
- IP whitelist/blacklist (optional)

---

### 4. **Testing/Pengujian** ❌
**Status**: **BELUM ADA** ❌

**Kekurangan**:
- Tidak ada unit testing
- Tidak ada integration testing  
- Tidak ada end-to-end testing
- Tidak ada test coverage report
- Tidak ada CI/CD pipeline untuk automated testing
- Tidak ada test scripts di `package.json`

**Framework yang Bisa Digunakan**:
- Unit test: **Jest** (recommended), Mocha, Vitest
- Integration test: **Supertest** (untuk API testing)
- E2E test: **Cypress** (recommended), Playwright, Selenium
- Coverage: **Jest** built-in, Istanbul/nyc

**Yang Perlu Dikerjakan** (Prioritas Tinggi):
1. Setup Jest untuk unit testing
2. Test utilities functions (`server/utils/auth.js`)
3. Test middleware (`authenticate`, `ownerOnly`, `errorHandler`)
4. Test API endpoints dengan Supertest
5. Mock database untuk testing
6. Tambah npm scripts: `"test"`, `"test:watch"`, `"test:coverage"`
7. Target minimum coverage: 70%

**Contoh Test yang Harus Ada**:
```javascript
// utils/auth.test.js
describe('hashPin', () => {
  test('should hash PIN with bcrypt', async () => {
    const pin = '1234';
    const hash = await hashPin(pin);
    expect(hash).not.toBe(pin);
  });
});

// routes/auth.test.js
describe('POST /api/auth/login', () => {
  test('should return token on valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ userId: 'u123', pin: '1234' });
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('accessToken');
  });
});
```

---

### 5. **Deployment** ❌
**Status**: **BELUM DI-DEPLOY** ❌

**Kekurangan**:
- Aplikasi hanya berjalan lokal (localhost:3000 & localhost:5173)
- Tidak ada production environment
- Tidak ada domain/hosting
- Tidak ada SSL certificate
- Tidak ada monitoring & logging production
- Tidak ada environment-specific configs (dev vs prod)

**Yang Sudah Siap**:
✅ `.env` configuration file
✅ `npm start` script untuk production mode
✅ Error handling middleware
✅ CORS configuration
✅ Security headers (Helmet.js)
✅ Modular structure siap deploy

**Platform Deployment yang Bisa Digunakan**:

**Option 1: Separated Deployment** (Recommended)
- **Frontend**: Vercel / Netlify / Cloudflare Pages (gratis)
- **Backend**: Railway / Render / Fly.io (gratis tier tersedia)
- **Database**: SQLite di backend server, atau migrate ke PostgreSQL (Supabase/Railway)

**Option 2: Monolithic**
- **Full-stack**: Railway / Render (backend serve frontend static files)
- **Database**: SQLite included di container

**Yang Perlu Dikerjakan** (Prioritas Tinggi):
1. Setup Railway/Render account
2. Push code ke GitHub repository
3. Connect repository ke deployment platform
4. Set environment variables di platform:
   ```
   NODE_ENV=production
   PORT=8080
   JWT_SECRET=<strong-random-secret-32-chars>
   DATABASE_PATH=./server/database/laundry.db
   CORS_ORIGIN=https://laundry-frontend.vercel.app
   ```
5. Deploy backend & test endpoints
6. Deploy frontend dengan updated API_URL
7. Setup custom domain (optional, ~$10-20/tahun)
8. Enable SSL (auto dari platform)
9. Setup monitoring (UptimeRobot gratis)

**Deployment Checklist**:
- [ ] Create GitHub repository
- [ ] Push code to GitHub
- [ ] Deploy backend to Railway/Render
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Update CORS_ORIGIN
- [ ] Update API_URL di frontend
- [ ] Test production endpoints
- [ ] Setup domain & SSL
- [ ] Setup monitoring
- [ ] Database backup strategy

---

### 6. **Dokumentasi** ✅
**Status**: **SELESAI** ✅ (Teknis) / **SEBAGIAN** ⚠️ (User & Capstone)

**Yang Sudah Dikerjakan**:
✅ README.md - dokumentasi aplikasi original  
✅ README-API.md - dokumentasi API lengkap (1200+ baris)  
✅ QUICK-START.md - panduan quick start  
✅ PENGEMBANGAN.md - dokumen ini (roadmap)  
✅ Inline comments di kode  
✅ .env.example struktur (ada di .env)  

**Bukti Implementasi**:
- Files: `README.md`, `README-API.md`, `QUICK-START.md`, `PENGEMBANGAN.md`
- API docs include: endpoints, parameters, responses, authentication flow
- Troubleshooting section
- Security notes

**Yang Perlu Ditambahkan** (Prioritas Sedang-Tinggi):

**Untuk Development**:
- [ ] Swagger/OpenAPI documentation (interactive API docs)
- [ ] JSDoc comments untuk functions
- [ ] Architecture diagram (system design)
- [ ] Database ERD (Entity Relationship Diagram)
- [ ] Sequence diagrams untuk complex flows

**Untuk User**:
- [ ] User Manual (PDF) - panduan lengkap untuk end-user
- [ ] Admin Guide - panduan untuk pemilik laundry
- [ ] FAQ - pertanyaan umum
- [ ] Video tutorial (optional)

**Untuk Capstone**:
- [ ] Proposal document
- [ ] Requirements analysis
- [ ] Use Case Diagram
- [ ] Activity Diagram / Flowchart
- [ ] Testing Results & Screenshots
- [ ] Performance testing results (optional)
- [ ] Conclusion & Future Works

---

## 🟡 Kekurangan Teknis & UX Lainnya

### 7. **Validasi Data** ⚠️
**Status**: **SEBAGIAN** ⚠️

**Yang Sudah Ada**:
✅ Basic validation di backend (required fields, type checking)
✅ Manual validation di route handlers
✅ Error messages untuk invalid input

**Yang Perlu Ditingkatkan**:
- [ ] Validation library (Joi/Zod) untuk schema-based validation
- [ ] Sanitasi input untuk prevent XSS (DOMPurify/validator.js)
- [ ] Validasi format nomor WhatsApp (internasional)
- [ ] Validasi konflik data (double booking, etc)
- [ ] Centralized validation middleware

**Bukti**: Validation ada di tiap route file, tapi masih manual (contoh: `server/routes/auth.routes.js` line 17-26)

---

### 8. **Error Handling** ✅
**Status**: **SELESAI** ✅

**Yang Sudah Ada**:
✅ Global error handler middleware (`server/middleware/error.middleware.js`)
✅ 404 Not Found handler
✅ Consistent error response format
✅ Error logging di development mode
✅ Try-catch blocks di semua route handlers

**Yang Perlu Ditingkatkan**:
- [ ] Error logging ke file (Winston/Pino)
- [ ] Error monitoring service (Sentry)
- [ ] User-friendly error messages (lebih detail)
- [ ] Error codes standardization

---

### 9. **Performance** ⚠️
**Status**: **SEBAGIAN** ⚠️

**Yang Sudah Ada**:
✅ Database indexes (created_at, status, deadline)
✅ WAL mode SQLite untuk better concurrency
✅ Pagination support di API (limit/offset)

**Yang Perlu Ditingkatkan**:
- [ ] Response caching (Redis untuk data yang sering diakses)
- [ ] Database query optimization (N+1 problem check)
- [ ] Lazy loading di frontend
- [ ] Virtual scrolling untuk list panjang
- [ ] Image optimization (jika ada upload image nanti)
- [ ] Compression middleware (gzip/brotli)
- [ ] Database connection pooling (jika migrate ke PostgreSQL)

---

### 10. **Accessibility** ⚠️
**Status**: **SEBAGIAN** ⚠️

**Yang Sudah Ada**:
✅ Semantic HTML tags
✅ aria-label untuk beberapa element
✅ Keyboard navigation basic
✅ Focus visible (CSS)

**Yang Perlu Ditingkatkan**:
- [ ] Screen reader optimization lengkap
- [ ] Keyboard navigation untuk semua interactive elements
- [ ] ARIA attributes lengkap (aria-expanded, aria-controls, etc)
- [ ] Contrast ratio check (WCAG AA compliance)
- [ ] Skip navigation link
- [ ] Focus trap di modal/dialog
- [ ] Announcement region (aria-live) untuk dynamic content

---

### 11. **Security** ✅ / ⚠️
**Status**: **SELESAI** ✅ (Basic) / **PERLU DITINGKATKAN** ⚠️ (Advanced)

**Yang Sudah Ada**:
✅ bcrypt untuk PIN hashing
✅ JWT untuk authentication
✅ Helmet.js untuk security headers
✅ CORS configuration
✅ Rate limiting (100 req/15 min)
✅ Parameterized queries (SQL injection prevention)
✅ Environment variables untuk secrets

**Yang Perlu Ditingkatkan**:
- [ ] CSP (Content Security Policy) yang lebih strict
- [ ] Input sanitization library (validator.js, xss)
- [ ] CSRF protection (csurf middleware)
- [ ] Account lockout mechanism
- [ ] Encryption at rest (untuk data sensitif)
- [ ] Security audit & penetration testing
- [ ] HTTPS enforcement (di production)
- [ ] Secure session management (httpOnly cookies)

---

### 12. **Data Export/Import** ❌
**Status**: **BELUM ADA** ❌

**Yang Perlu Dikerjakan**:
- [ ] Export transactions ke Excel (xlsx library)
- [ ] Export reports ke PDF (pdfkit/puppeteer)
- [ ] Export customers ke CSV
- [ ] Import transactions dari Excel (bulk input)
- [ ] Data backup manual (database export)
- [ ] Data restore functionality
- [ ] Endpoints: `GET /api/reports/export?format=xlsx`

---

### 13. **Notifikasi** ⚠️
**Status**: **SEBAGIAN** ⚠️ (Manual WhatsApp)

**Yang Sudah Ada**:
✅ WhatsApp template message (manual copy-paste)
✅ WhatsApp deep link (wa.me)

**Yang Perlu Ditingkatkan**:
- [ ] WhatsApp auto-send via API (Fonnte/Wablas/Twilio)
- [ ] Email notifications (Nodemailer + Gmail SMTP)
- [ ] Push notifications (Firebase Cloud Messaging)
- [ ] In-app notifications (real-time dengan WebSocket/SSE)
- [ ] Reminder otomatis H-1 deadline
- [ ] Notification preferences (user bisa disable/enable)

---

## ✅ Usulan Pengembangan (Roadmap)

### **FASE 1: Backend & Database** (Prioritas Tinggi)

#### 1.1 Setup Backend Framework
**Tech Stack Options**:
- **Node.js + Express.js** (Recommended - JavaScript full-stack)
- **Python + FastAPI** (Alternatif - modern & fast)
- **PHP + Laravel** (Alternatif - mature ecosystem)

**Deliverables**:
- Project structure dengan separation of concerns
- Environment configuration (.env)
- Database connection setup
- Middleware (error handling, logging, cors)

#### 1.2 Database Design & Implementation
**Database Options**:
- **PostgreSQL** (Recommended - robust, relational)
- **MySQL** (Alternatif - popular)
- **MongoDB** (Alternatif - NoSQL, flexible schema)

**Schema Tables** (untuk relational DB):
```sql
users (id, name, role, pin_hash, created_at, updated_at)
outlets (id, owner_id, name, created_at, updated_at)
services (id, outlet_id, name, price, unit, duration_days)
customers (id, outlet_id, name, phone, created_at, updated_at)
transactions (id, outlet_id, customer_id, service_id, invoice_no, 
              qty, discount, total, status, paid, deadline, 
              notes, created_by, created_at, updated_at)
expenses (id, outlet_id, description, amount, date, created_by)
audit_logs (id, user_id, action, table_name, record_id, timestamp)
```

**Deliverables**:
- ERD (Entity Relationship Diagram)
- Database migration files
- Seed data untuk development
- Database indexes untuk performance

#### 1.3 ORM/Query Builder
- Sequelize (Node.js)
- Prisma (Node.js - modern, type-safe)
- SQLAlchemy (Python)
- Eloquent (Laravel)

---

### **FASE 2: REST API Development** (Prioritas Tinggi)

#### 2.1 API Architecture
**Pattern**: RESTful API dengan resource-based routing

**Best Practices**:
- Versioning (e.g., /api/v1/)
- Consistent naming conventions
- HTTP status codes yang proper
- JSON response format standar
- API documentation (Swagger/OpenAPI)

#### 2.2 Endpoints Specification

**Authentication**:
```
POST   /api/v1/auth/register      # Register owner
POST   /api/v1/auth/login         # Login
POST   /api/v1/auth/logout        # Logout
POST   /api/v1/auth/refresh       # Refresh token
POST   /api/v1/auth/change-pin    # Change PIN
```

**Users Management** (Owner only):
```
GET    /api/v1/users              # List workers
POST   /api/v1/users              # Add worker
PUT    /api/v1/users/:id          # Update worker
DELETE /api/v1/users/:id          # Delete worker
```

**Transactions**:
```
GET    /api/v1/transactions              # List (with filters & pagination)
GET    /api/v1/transactions/:id          # Detail
POST   /api/v1/transactions              # Create
PUT    /api/v1/transactions/:id          # Update
DELETE /api/v1/transactions/:id          # Delete (owner only)
PATCH  /api/v1/transactions/:id/status   # Update status
PATCH  /api/v1/transactions/:id/payment  # Mark as paid
GET    /api/v1/transactions/search?q=... # Search
```

**Customers**:
```
GET    /api/v1/customers          # List
GET    /api/v1/customers/:id      # Detail with transaction history
```

**Services**:
```
GET    /api/v1/services           # List
POST   /api/v1/services           # Create (owner only)
PUT    /api/v1/services/:id       # Update (owner only)
DELETE /api/v1/services/:id       # Delete (owner only)
```

**Expenses** (Owner only):
```
GET    /api/v1/expenses           # List
POST   /api/v1/expenses           # Create
PUT    /api/v1/expenses/:id       # Update
DELETE /api/v1/expenses/:id       # Delete
```

**Reports** (Owner only):
```
GET    /api/v1/reports/dashboard        # Dashboard summary
GET    /api/v1/reports/financial?period=... # Financial report
GET    /api/v1/reports/transactions?period=... # Transaction report
GET    /api/v1/reports/export?format=xlsx # Export to Excel/PDF
```

**Outlet Settings** (Owner only):
```
GET    /api/v1/outlet             # Get outlet info
PUT    /api/v1/outlet             # Update outlet info
```

#### 2.3 API Features
- **Pagination**: `?page=1&limit=20`
- **Filtering**: `?status=completed&paid=true`
- **Sorting**: `?sort=created_at&order=desc`
- **Field selection**: `?fields=id,name,total`
- **Search**: `?q=customer_name`
- **Date range**: `?start_date=2024-01-01&end_date=2024-12-31`

#### 2.4 Response Format Standar
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "id": 1,
    "invoice_no": "LD-0001",
    ...
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "request_id": "abc-123"
  }
}
```

Error response:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "phone",
        "message": "Phone number is required"
      }
    ]
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "request_id": "abc-123"
  }
}
```

---

### **FASE 3: Authentication & Authorization** (Prioritas Tinggi)

#### 3.1 JWT (JSON Web Token) Implementation
**Features**:
- Access token (short-lived, 15 min)
- Refresh token (long-lived, 7 days)
- Token blacklist untuk logout
- Token rotation untuk security

**Workflow**:
```
1. User login → Server verify PIN
2. Server generate access_token + refresh_token
3. Client store tokens (httpOnly cookie / localStorage)
4. Client send access_token di header setiap request
5. Jika expired → refresh menggunakan refresh_token
6. Logout → blacklist refresh_token
```

#### 3.2 Role-Based Access Control (RBAC)
**Roles**:
- `owner`: Full access
- `worker`: Limited access (tidak bisa hapus, tidak bisa laporan keuangan)

**Middleware**:
```javascript
// Contoh middleware
authMiddleware()      // Verify token
ownerOnly()          // Only owner can access
workerOrOwner()      // Both can access
```

#### 3.3 Security Enhancements
- **Rate Limiting**: Max 5 login attempts per 15 minutes
- **Account Lockout**: Lock after 5 failed attempts
- **PIN Policy**: Min 4 digit, max 8 digit
- **Session Management**: Track active sessions
- **Audit Log**: Log semua authentication events
- **2FA (Optional)**: SMS/Email OTP untuk transaksi sensitif

---

### **FASE 4: Testing** (Prioritas Tinggi)

#### 4.1 Unit Testing
**Target Coverage**: Minimal 80%

**What to Test**:
- Utility functions (formatting, calculation, validation)
- Business logic (price calculation, deadline calculation)
- Database models & repositories
- API controllers

**Tools**:
- Jest (JavaScript)
- pytest (Python)
- PHPUnit (PHP)

**Example**:
```javascript
describe('Transaction Service', () => {
  test('should calculate total price correctly', () => {
    const result = calculateTotal(10, 5000, 1000); // qty, price, discount
    expect(result).toBe(49000);
  });
  
  test('should calculate deadline correctly', () => {
    const result = calculateDeadline(new Date('2024-01-01'), 2); // start, days
    expect(result).toEqual(new Date('2024-01-03'));
  });
});
```

#### 4.2 Integration Testing
**What to Test**:
- API endpoints (request → response)
- Database operations (CRUD)
- Authentication flow
- Authorization checks
- Error handling

**Tools**:
- Supertest (Node.js)
- TestClient (FastAPI)
- Laravel Testing

**Example**:
```javascript
describe('POST /api/v1/transactions', () => {
  test('should create transaction with valid data', async () => {
    const response = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customer_name: 'John Doe',
        service_id: 1,
        qty: 5,
        ...
      });
    
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('invoice_no');
  });
  
  test('should return 401 without token', async () => {
    const response = await request(app)
      .post('/api/v1/transactions')
      .send({...});
    
    expect(response.status).toBe(401);
  });
});
```

#### 4.3 End-to-End (E2E) Testing
**What to Test**:
- Complete user flows (login → create transaction → update status → logout)
- UI interactions
- Cross-browser compatibility
- Responsive design

**Tools**: Cypress, Playwright

**Example** (Cypress):
```javascript
describe('Transaction Flow', () => {
  it('should create and complete a transaction', () => {
    cy.visit('/');
    cy.login('owner', '1234');
    cy.get('[data-open="dtrx"]').click();
    cy.get('#nama').type('Jane Doe');
    cy.get('#svc').select('Cuci + setrika');
    cy.get('#qty').type('3');
    cy.get('button[type="submit"]').click();
    cy.contains('LD-0001').should('be.visible');
  });
});
```

#### 4.4 Load Testing (Optional)
**Tool**: Apache JMeter, k6

**Scenario**:
- 100 concurrent users
- 1000 transactions created dalam 1 menit
- Response time < 500ms untuk 95% request

#### 4.5 CI/CD Pipeline
**Platform**: GitHub Actions, GitLab CI, Jenkins

**Workflow**:
```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
      - name: Install dependencies
        run: npm install
      - name: Run tests
        run: npm test
      - name: Upload coverage
        run: npm run coverage
```

---

### **FASE 5: Deployment & DevOps** (Prioritas Tinggi)

#### 5.1 Infrastructure Setup

**Option 1: Monolithic Deployment**
- **Frontend + Backend**: Single server
- **Platform**: Railway, Heroku, DigitalOcean App Platform
- **Pros**: Simple, mudah maintain
- **Cons**: Tidak scalable, single point of failure

**Option 2: Separated Deployment** (Recommended)
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Backend API**: Railway, Fly.io, AWS Elastic Beanstalk
- **Database**: Supabase (PostgreSQL), MongoDB Atlas, AWS RDS
- **Pros**: Scalable, independent deployment
- **Cons**: Lebih kompleks

**Option 3: Cloud Native** (Advanced)
- **Container**: Docker
- **Orchestration**: Kubernetes (Google GKE, AWS EKS)
- **Serverless**: AWS Lambda, Google Cloud Functions
- **Pros**: Highly scalable, cost-efficient
- **Cons**: Learning curve tinggi

#### 5.2 Deployment Steps

**Frontend (Vercel - Recommended)**:
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel --prod
```

**Backend (Railway - Recommended)**:
```bash
# 1. Install Railway CLI
npm i -g @railway/cli

# 2. Login
railway login

# 3. Init project
railway init

# 4. Link database
railway add postgres

# 5. Deploy
railway up
```

**Database Migration on Production**:
```bash
# Jalankan migration
railway run npm run migrate

# Seed data (hanya sekali)
railway run npm run seed
```

#### 5.3 Environment Configuration

**Development (.env.development)**:
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://localhost:5432/laundry_dev
JWT_SECRET=dev-secret-key
CORS_ORIGIN=http://localhost:5173
```

**Production (.env.production)**:
```env
NODE_ENV=production
PORT=8080
DATABASE_URL=postgresql://user:pass@host:5432/laundry_prod
JWT_SECRET=production-secure-random-key-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=https://laundry-rumahan.vercel.app
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX=100
LOG_LEVEL=error
```

#### 5.4 Domain & SSL
- Beli domain di Niagahoster, Rumahweb, Namecheap ($10-$20/tahun)
- Setup DNS pointing ke deployment platform
- SSL certificate otomatis dari Let's Encrypt (via Vercel/Railway)
- Custom domain: `www.laundry-rumahan.com`

#### 5.5 Monitoring & Logging

**Application Monitoring**:
- **Uptime**: UptimeRobot (free)
- **Performance**: New Relic, Datadog (paid), atau Sentry (free tier)
- **Logs**: LogRocket, Papertrail

**Metrics to Monitor**:
- API response time
- Error rate
- Database query performance
- Server CPU/Memory usage
- Active users

**Alerting**:
- Email/SMS alert jika server down
- Slack notification untuk errors
- Daily/weekly report

#### 5.6 Backup Strategy
- **Database**: Automated daily backup (Railway/Supabase provides this)
- **Storage**: Retention 30 days
- **Disaster Recovery Plan**: Restore procedure documented

---

### **FASE 6: Additional Features** (Prioritas Sedang)

#### 6.1 WhatsApp Integration (Automated)
**Current**: Manual copy-paste
**Goal**: Automated sending

**Option 1**: WhatsApp Business API (Official, $$$)
**Option 2**: Unofficial API (Baileys, WAHA) - Risky
**Option 3**: Third-party (Fonnte, Wablas) - Rp 50k-200k/bulan

**Features**:
- Auto-send notifikasi saat status berubah
- Template message dengan variables
- Blast message untuk promo
- Reminder otomatis H-1 deadline

#### 6.2 Notification System
- **Email**: Nodemailer + Gmail SMTP (free)
- **Push Notification**: Firebase Cloud Messaging (free)
- **In-app Notification**: Real-time dengan WebSocket

#### 6.3 Export/Import Data
**Export**:
- Excel: library `xlsx` atau `exceljs`
- PDF: library `pdfkit` atau `puppeteer`
- CSV: native JavaScript

**Import**:
- Upload Excel/CSV untuk bulk input transaksi
- Validation & preview sebelum save

**Endpoints**:
```
GET  /api/v1/reports/export?format=xlsx&period=monthly
POST /api/v1/transactions/import (multipart/form-data)
```

#### 6.4 Advanced Reporting
- Grafik pendapatan bulanan (Chart.js / Recharts)
- Grafik layanan terpopuler
- Grafik tren pelanggan
- Heatmap hari/jam sibuk
- Forecasting revenue (simple linear regression)

#### 6.5 Customer Loyalty Program
- Poin reward setiap transaksi
- Diskon otomatis untuk pelanggan loyal
- Member tier (Bronze, Silver, Gold)
- Birthday discount

#### 6.6 Inventory Management (Advanced)
- Track stok deterjen, pewangi, dll
- Alert saat stok menipis
- Expense otomatis saat restock

#### 6.7 Multi-Outlet Support (Advanced)
- Satu owner bisa punya banyak outlet
- Dashboard konsolidasi semua outlet
- Worker assignment per outlet
- Inter-outlet transfer data

---

### **FASE 7: Performance Optimization** (Prioritas Rendah)

#### 7.1 Frontend
- Code splitting & lazy loading
- Image optimization (WebP, lazy load)
- Service Worker untuk PWA (offline mode)
- Memoization untuk prevent re-render
- Virtual scrolling untuk list panjang

#### 7.2 Backend
- Database indexing untuk query cepat
- Query optimization (N+1 problem)
- Caching (Redis) untuk data yang sering diakses
- Connection pooling
- Load balancing (jika traffic tinggi)

#### 7.3 Database
- Partitioning untuk data besar
- Archiving old transactions
- Read replica untuk reporting

---

### **FASE 8: Security Hardening** (Ongoing)

#### 8.1 Application Security
- **Input Validation**: Joi, Zod, express-validator
- **SQL Injection Prevention**: ORM/parameterized query
- **XSS Prevention**: Sanitize HTML input, CSP headers
- **CSRF Protection**: CSRF token
- **DDoS Protection**: Cloudflare, rate limiting

#### 8.2 Data Protection
- **Encryption at Rest**: Database encryption
- **Encryption in Transit**: HTTPS/TLS
- **Sensitive Data**: Hash (password), encrypt (credit card)
- **GDPR Compliance**: Right to delete, data export

#### 8.3 Security Headers
```javascript
// Helmet.js (Node.js)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "fonts.googleapis.com"],
      fontSrc: ["'self'", "fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

#### 8.4 Penetration Testing
- OWASP Top 10 checklist
- Security audit before production
- Periodic vulnerability scan

---

## 📊 Prioritas Implementasi (Updated)

### **SUDAH SELESAI** ✅ (Tahap 1 - Backend Foundation)
1. ✅ Backend (Node.js + Express + SQLite)
2. ✅ REST API lengkap (33 endpoints)
3. ✅ JWT Authentication & RBAC
4. ✅ Database schema dengan 8 tables
5. ✅ Security basics (bcrypt, helmet, rate-limit, CORS)
6. ✅ Error handling middleware
7. ✅ Documentation teknis (README-API.md, QUICK-START.md)

### **Must Have - Tahap 2** (Untuk Lulus Capstone) 🔴
8. ⏳ **Unit Testing** - Jest untuk utils & middleware (Target: 70% coverage)
9. ⏳ **Integration Testing** - Supertest untuk API endpoints
10. ⏳ **API Documentation** - Swagger/OpenAPI interactive docs
11. ⏳ **Deployment Production** - Railway (backend) + Vercel (frontend)
12. ⏳ **Domain & SSL** - Custom domain dengan HTTPS
13. ⏳ **Monitoring Setup** - UptimeRobot untuk uptime monitoring

### **Should Have - Tahap 3** (Nilai Plus) ⭐
14. ⏳ E2E Testing - Cypress untuk user flow testing
15. ⏳ CI/CD Pipeline - GitHub Actions untuk automated test & deploy
16. ⏳ Request Validation - Joi/Zod untuk schema validation
17. ⏳ Error Logging - Winston/Pino ke file
18. ⏳ WhatsApp Auto-send - Integrasi Fonnte/Wablas API
19. ⏳ Export Excel/PDF - Generate reports
20. ⏳ User Documentation - User manual & FAQ

### **Nice to Have - Tahap 4** (Bonus) 🌟
21. ⏳ Advanced Reporting - Grafik dengan Chart.js
22. ⏳ PWA Support - Offline mode dengan Service Worker
23. ⏳ Load Testing - Apache JMeter / k6
24. ⏳ Database Migration - PostgreSQL untuk scalability
25. ⏳ Caching Layer - Redis untuk performance
26. ⏳ Multi-outlet Support - Satu owner banyak outlet
27. ⏳ Inventory Management - Track stok deterjen, dll
28. ⏳ Customer Loyalty - Poin & reward system
29. ⏳ Email Notifications - Nodemailer integration
30. ⏳ Push Notifications - Firebase Cloud Messaging

---

## 🗓️ Timeline Estimasi (Revised)

### **Sprint 1 (Week 1-2): Testing** ✅ → ⏳
**Status**: Backend selesai, perlu testing
- [x] ~~Setup backend & database~~ (SELESAI)
- [x] ~~Create all API endpoints~~ (SELESAI)
- [ ] Setup Jest & write unit tests
- [ ] Write integration tests dengan Supertest
- [ ] Achieve 70% test coverage
- [ ] Fix bugs found during testing

**Deliverables**:
- Unit tests untuk utils, middleware
- Integration tests untuk semua endpoints
- Test coverage report
- Bug fixes

---

### **Sprint 2 (Week 3-4): Documentation & Deployment**
**Status**: Siap deploy
- [ ] Create Swagger/OpenAPI documentation
- [ ] Update user documentation
- [ ] Deploy backend ke Railway/Render
- [ ] Deploy frontend ke Vercel/Netlify
- [ ] Setup custom domain & SSL
- [ ] Configure production environment variables
- [ ] Test production environment

**Deliverables**:
- Interactive API docs (Swagger)
- Production deployment (backend + frontend)
- Working domain with HTTPS
- Production environment tested

---

### **Sprint 3 (Week 5-6): Enhancement & Polish**
**Status**: Improvement phase
- [ ] Add request validation (Joi/Zod)
- [ ] Implement error logging (Winston)
- [ ] Setup monitoring (UptimeRobot)
- [ ] E2E testing dengan Cypress
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] WhatsApp integration (optional)
- [ ] Export to Excel/PDF (optional)

**Deliverables**:
- Validation middleware
- Logging system
- Monitoring dashboard
- E2E test suite
- CI/CD automated workflow

---

### **Sprint 4 (Week 7-8): Capstone Documentation**
**Status**: Final preparation
- [ ] Write project proposal
- [ ] Create diagrams (Use Case, Activity, Sequence, ERD)
- [ ] Compile testing results
- [ ] Performance testing & optimization
- [ ] Final bug fixes
- [ ] Presentation preparation
- [ ] Video demo (optional)

**Deliverables**:
- Complete Capstone documentation
- All required diagrams
- Testing report with screenshots
- Performance report
- Presentation slides
- Final application ready for review

**Total**: 2 bulan (8 minggu) - **Week 1-2 sudah selesai (Backend)** ✅

---

## �️ Tech Stack Saat Ini

### **Backend** ✅
- **Runtime**: Node.js (v24+)
- **Framework**: Express.js v4.18
- **Database**: SQLite3 v5.1 (file-based)
- **Authentication**: JWT (jsonwebtoken v9) + bcrypt v5.1
- **Security**: Helmet v7.1, express-rate-limit v7, CORS v2.8
- **Logging**: Morgan v1.10 (development)
- **Dev Tools**: Nodemon v3, Concurrently v8

### **Frontend** ✅
- **Core**: Vanilla JavaScript (ES6+)
- **Styling**: CSS3 dengan CSS Variables (theming)
- **Font**: Plus Jakarta Sans (Google Fonts)
- **Icons**: Emoji
- **Layout**: CSS Grid & Flexbox
- **Features**: Dark mode, responsive, mobile-first

### **Testing** ❌
- **Unit Test**: Belum ada (Recommended: Jest)
- **Integration Test**: Belum ada (Recommended: Supertest)
- **E2E Test**: Belum ada (Recommended: Cypress)
- **Coverage**: Belum ada (Target: Jest built-in)

### **Deployment** ❌
- **Backend**: Localhost:3000 (Belum deploy)
- **Frontend**: Localhost:5173 (Belum deploy)
- **Database**: Local file (Belum production DB)
- **CI/CD**: Belum ada

### **Documentation** ✅
- **Technical**: README-API.md (Complete)
- **Quick Start**: QUICK-START.md (Complete)
- **User Guide**: Belum ada
- **API Docs**: Belum ada (Swagger/OpenAPI)

---

## �📝 Dokumentasi yang Perlu Dibuat

### 1. **Technical Documentation** ⚠️
**Status**: Sebagian selesai

**Yang Sudah Ada**:
- ✅ README.md - Overview aplikasi
- ✅ README-API.md - Complete API documentation
- ✅ QUICK-START.md - Getting started guide
- ✅ PENGEMBANGAN.md - Development roadmap (file ini)
- ✅ Inline comments di kode

**Yang Perlu Ditambahkan**:
- [ ] **Swagger/OpenAPI** - Interactive API documentation
  - Install: swagger-ui-express, swagger-jsdoc
  - Endpoint: `GET /api-docs`
  - Auto-generated dari JSDoc comments
  
- [ ] **Architecture Diagram** - System design overview
  - Frontend <-> Backend <-> Database flow
  - Authentication flow diagram
  - Tools: draw.io, Lucidchart, Mermaid

- [ ] **Database ERD** - Entity Relationship Diagram
  - 8 tables dengan relationships
  - Foreign keys & indexes
  - Tools: dbdiagram.io, draw.io

- [ ] **Sequence Diagrams** - Complex flow visualization
  - User registration flow
  - Transaction creation flow
  - Token refresh flow
  - Tools: Mermaid, PlantUML

- [ ] **JSDoc Comments** - Function documentation
  - Tambah @param, @returns, @example
  - Generate HTML docs dengan jsdoc

---

### 2. **User Documentation** ❌
**Status**: Belum ada

**Yang Perlu Dibuat**:
- [ ] **User Manual (PDF)** - Panduan lengkap end-user
  - Cara registrasi & login
  - Cara menambah transaksi
  - Cara update status cucian
  - Cara melihat laporan
  - Troubleshooting umum
  - Tools: Google Docs -> PDF

- [ ] **Admin Guide** - Panduan pemilik laundry
  - Setup aplikasi pertama kali
  - Mengelola pekerja
  - Mengelola layanan & harga
  - Membaca laporan keuangan
  - Best practices

- [ ] **FAQ** - Frequently Asked Questions
  - Bagaimana cara reset PIN?
  - Bagaimana cara backup data?
  - Bagaimana jika lupa PIN?
  - Troubleshooting error messages

- [ ] **Video Tutorial** (Optional)
  - Screen recording penggunaan aplikasi
  - 5-10 menit overview
  - Upload ke YouTube
  - Tools: OBS Studio, ScreenToGif

---

### 3. **Capstone Documentation** ❌
**Status**: Belum ada (Prioritas Tinggi)

**Yang Perlu Dibuat untuk Presentasi**:

- [ ] **Proposal** - Dokumen proposal project
  - Latar belakang masalah
  - Tujuan pembuatan aplikasi
  - Target pengguna
  - Fitur yang akan dikembangkan
  - Timeline pengerjaan

- [ ] **Requirements Analysis** - Analisis kebutuhan
  - Functional requirements (fitur apa saja)
  - Non-functional requirements (performance, security)
  - User stories
  - Acceptance criteria

- [ ] **Use Case Diagram** - User interaction diagram
  - Actor: Pemilik, Pekerja
  - Use cases: Login, Tambah Transaksi, Lihat Laporan, dll
  - Tools: draw.io, PlantUML, StarUML

- [ ] **Activity Diagram / Flowchart** - Process flow
  - Login flow
  - Transaction creation flow
  - Status update flow
  - Tools: draw.io, Lucidchart

- [ ] **Sequence Diagram** - Interaction timeline
  - User -> Frontend -> Backend -> Database
  - Authentication flow
  - API request/response flow

- [ ] **Class Diagram** (Optional)
  - Database entities sebagai classes
  - Relationships antar entities

- [ ] **Testing Results** - Laporan hasil testing
  - Unit test results & coverage
  - Integration test results
  - E2E test results (dengan screenshots)
  - Bug fixes yang dilakukan

- [ ] **Performance Testing** (Optional)
  - Load testing results (JMeter/k6)
  - Response time benchmarks
  - Concurrent users stress test
  - Database query performance

- [ ] **Deployment Guide** - Cara deploy ke production
  - Step-by-step deployment
  - Configuration yang diperlukan
  - Troubleshooting deployment issues

- [ ] **Conclusion & Future Works** - Kesimpulan
  - Apa yang sudah dicapai
  - Challenges yang dihadapi
  - Lessons learned
  - Future improvements & roadmap

- [ ] **Screenshots & Demo** - Visual documentation
  - Screenshot setiap halaman aplikasi
  - Screenshot hasil testing
  - Screenshot monitoring dashboard
  - Video demo penggunaan (5-10 menit)

---

## 💡 Tips Pengerjaan

1. **Incremental Development**: Jangan langsung semua, kerjakan bertahap
2. **Git Best Practice**: Commit sering dengan message yang jelas
3. **Code Review**: Jika ada partner, review code satu sama lain
4. **Testing First**: Tulis test dulu sebelum implement (TDD)
5. **Documentation**: Update docs seiring development
6. **Ask for Help**: Jangan malu tanya ke dosen/teman/forum
7. **Time Management**: Gunakan Trello/Notion untuk tracking progress

---

## 📚 Learning Resources

### Backend & API
- [Express.js Documentation](https://expressjs.com/)
- [REST API Best Practices](https://www.freecodecamp.org/news/rest-api-best-practices-rest-endpoint-design-examples/)
- [JWT Authentication](https://jwt.io/introduction)

### Database
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Database Design Guide](https://www.lucidchart.com/pages/database-diagram/database-design)

### Testing
- [Jest Documentation](https://jestjs.io/)
- [Cypress Documentation](https://www.cypress.io/)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

### Deployment
- [Railway Documentation](https://docs.railway.app/)
- [Vercel Documentation](https://vercel.com/docs)
- [DigitalOcean Tutorials](https://www.digitalocean.com/community/tutorials)

### Security
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Web Security Academy](https://portswigger.net/web-security)

---

**Semangat! 🚀**

Dokumen ini adalah panduan lengkap untuk pengembangan. Ambil satu per satu, jangan overwhelmed. Yang penting konsisten dan bertanya jika stuck.

---

## 📊 Quick Reference: Status Implementasi

| Komponen | Status | Bukti | Prioritas Next |
|----------|--------|-------|----------------|
| **Backend** | ✅ Selesai | `server/index.js`, 8 route files | - |
| **Database** | ✅ Selesai | `server/database/laundry.db`, schema.sql | - |
| **REST API** | ✅ Selesai | 33 endpoints, 8 route files | Add Swagger docs |
| **Authentication** | ✅ Selesai | JWT + bcrypt, auth.middleware.js | Add account lockout |
| **Authorization** | ✅ Selesai | RBAC (owner/worker), ownerOnly middleware | - |
| **Security** | ✅ Selesai | Helmet, rate-limit, CORS, bcrypt | Add CSP, CSRF |
| **Error Handling** | ✅ Selesai | error.middleware.js | Add Winston logging |
| **Testing** | ❌ Belum | - | **Setup Jest (High)** |
| **Deployment** | ❌ Belum | Localhost only | **Deploy to Railway (High)** |
| **API Docs** | ❌ Belum | Manual docs only | **Add Swagger (High)** |
| **Monitoring** | ❌ Belum | - | Add UptimeRobot |
| **CI/CD** | ❌ Belum | - | GitHub Actions |
| **User Docs** | ❌ Belum | - | User manual PDF |
| **Capstone Docs** | ❌ Belum | - | **Diagrams & Report (High)** |

**Legend**: ✅ Selesai | ⚠️ Sebagian | ❌ Belum Ada | ⏳ Sedang Dikerjakan

---

## 🎯 Next Action Items (Prioritized)

### **Week 3-4: Testing** (Critical Path)
1. [ ] Install Jest & Supertest (`npm install -D jest supertest @types/jest`)
2. [ ] Add test scripts to package.json
3. [ ] Write unit tests untuk `server/utils/auth.js`
4. [ ] Write tests untuk middleware (authenticate, ownerOnly)
5. [ ] Write integration tests untuk auth endpoints
6. [ ] Write tests untuk transactions endpoints
7. [ ] Achieve 70% coverage
8. [ ] Fix bugs found

### **Week 5-6: Deployment** (Critical Path)
1. [ ] Create GitHub repository & push code
2. [ ] Sign up Railway/Render account
3. [ ] Deploy backend to Railway
4. [ ] Deploy frontend to Vercel
5. [ ] Configure environment variables
6. [ ] Test production endpoints
7. [ ] Setup custom domain (optional)
8. [ ] Setup UptimeRobot monitoring

### **Week 7-8: Documentation** (For Capstone)
1. [ ] Install Swagger UI Express
2. [ ] Add JSDoc comments & generate Swagger
3. [ ] Create Use Case Diagram
4. [ ] Create Activity Diagram
5. [ ] Create ERD
6. [ ] Write testing report
7. [ ] Compile Capstone documentation
8. [ ] Prepare presentation

---

**Current Phase**: Backend Complete ✅ → Moving to Testing Phase ⏳

**Completion**: ~40% (Backend & API done, need testing & deployment)
