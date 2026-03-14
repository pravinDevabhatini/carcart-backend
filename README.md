# Car Cart Partners — Backend API

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM) — falls back to in-memory data if not connected
- **Auth**: JWT (jsonwebtoken)
- **File Uploads**: Multer (photos, docs, proofs)
- **Timestamps**: moment-timezone (all timestamps in IST Asia/Kolkata)

---

## Quick Start

```bash
cd backend
npm install
cp .env .env.local   # edit with your real values
npm run dev          # development with nodemon
npm start            # production
```

API will be available at: `http://localhost:5000`

---

## Project Structure

```
backend/
├── src/
│   ├── server.js                  ← Entry point
│   ├── config/
│   │   ├── db.js                  ← MongoDB connection
│   │   └── constants.js           ← Roles, permissions, series config
│   ├── middleware/
│   │   ├── authMiddleware.js      ← JWT protect + role-based restrictTo
│   │   ├── uploadMiddleware.js    ← Multer for photos/docs/proofs
│   │   └── errorMiddleware.js     ← Global error handler
│   ├── models/
│   │   ├── User.js                ← User schema (Mongoose)
│   │   ├── Car.js                 ← Car schema with investors, photos, docs
│   │   ├── Deposit.js             ← Transaction schema
│   │   ├── Investment.js          ← Investment request schema
│   │   └── Notification.js        ← WhatsApp notification log
│   ├── controllers/
│   │   ├── authController.js      ← Login, getMe
│   │   ├── userController.js      ← CRUD users + in-memory demo data
│   │   ├── carController.js       ← CRUD cars, mark sold, upload photos/docs
│   │   ├── depositController.js   ← Transactions, balances, proof uploads
│   │   ├── investmentController.js← Auto-distribute, approve/reject requests
│   │   ├── reportController.js    ← Overview, group, user, car, month reports
│   │   └── whatsappController.js  ← Send messages, notification log
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── carRoutes.js
│   │   ├── depositRoutes.js
│   │   ├── investmentRoutes.js
│   │   ├── reportRoutes.js
│   │   ├── groupRoutes.js
│   │   └── whatsappRoutes.js
│   └── utils/
│       ├── helpers.js             ← IST(), calcProfit(), autoDistribute()
│       └── whatsapp.js            ← WhatsApp Business API sender + templates
├── uploads/
│   ├── car-photos/                ← Car photos (max 5 per car)
│   ├── documents/                 ← Purchase/service docs
│   └── proofs/                    ← Deposit proof receipts
├── .env                           ← Environment variables
└── package.json
```

---

## API Endpoints

### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/login | Public | Login → returns JWT token |
| GET  | /api/auth/me | All (token) | Get current user info |

### Users
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET    | /api/users | Admin/SA/Acct | List all users |
| GET    | /api/users/:id | Own/Admin | Get user by ID |
| POST   | /api/users | Admin | Create user |
| PUT    | /api/users/:id | Admin | Update user |
| PATCH  | /api/users/:id/status | Admin | Toggle active/disabled |
| DELETE | /api/users/:id | Admin | Delete user |

### Cars
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET    | /api/cars | All | List cars (filter: ?status=sold\|available\|all&group=T1) |
| GET    | /api/cars/:id | All | Get car details |
| POST   | /api/cars | Admin | Add car |
| PUT    | /api/cars/:id | Admin | Edit car (price, details, dealer info) |
| PATCH  | /api/cars/:id/sold | Admin | Mark sold (buyer details, sold price) |
| POST   | /api/cars/:id/photos | Admin | Upload photos (max 5, mobile multipart) |
| POST   | /api/cars/:id/docs | Admin | Upload purchase/service doc |
| PATCH  | /api/cars/:id/dealer-visibility | Admin | Show/hide dealer info to partners |
| PATCH  | /api/cars/:id/buyer-visibility | Admin | Show/hide buyer info to partners |

### Deposits
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET    | /api/deposits | Admin/SA/Acct | All transactions |
| GET    | /api/deposits/summary | Admin/SA/Acct | Balance summary per user |
| GET    | /api/deposits/balance/:userId | Own/Admin | User balance + transaction history |
| POST   | /api/deposits/transaction | Admin/Acct | Add transaction + optional proof upload (IST timestamp) |

### Investments
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST   | /api/investments/assign | Admin | Auto-distribute equally among ≤5 investors |
| POST   | /api/investments/request | User | Self-invest request (5-hour approval window) |
| GET    | /api/investments/requests | Admin | View all pending requests |
| POST   | /api/investments/approve/:id | Admin | Approve request |
| POST   | /api/investments/reject/:id | Admin | Reject request |

### Reports (Admin/SuperAdmin/Accountant only)
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/reports/overview | Overview (sold+available split, footer totals) |
| GET | /api/reports/groups | Group-wise sold + available |
| GET | /api/reports/users | User-wise with group footer totals |
| GET | /api/reports/cars | Car-wise sold + available |
| GET | /api/reports/months | Month-wise cars, partners, groups |

### Groups
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/groups | All | All 30 groups with counts |
| GET | /api/groups/:id | All | Single group details |

### WhatsApp
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/whatsapp/send | Admin | Send to all/group/individual |
| GET  | /api/whatsapp/log | Admin/SA | Notification history |

---

## Roles & Permissions

| Permission | Super Admin | Admin | Accountant | User |
|------------|:-----------:|:-----:|:----------:|:----:|
| View Dashboard | ✅ | ✅ | ✅ | ✅ (own) |
| Add/Edit Cars | ❌ | ✅ | ❌ | ❌ |
| Mark Sold | ❌ | ✅ | ❌ | ❌ |
| Manage Deposits | ❌ | ✅ | ✅ | ❌ |
| View Reports | ✅ | ✅ | ✅ | ❌ |
| Manage Users | ❌ | ✅ | ❌ | ❌ |
| Assign Investments | ❌ | ✅ | ❌ | ❌ |
| Self-Invest Request | ❌ | ❌ | ❌ | ✅ |
| Send WhatsApp | ❌ | ✅ | ❌ | ❌ |
| Upload Proof | ❌ | ✅ | ✅ | ❌ |

---

## Demo Login Credentials

| Username | Password | Role |
|----------|----------|------|
| superadmin | super123 | Super Admin |
| admin | admin123 | Admin |
| accountant | acct123 | Accountant |
| rajesh | user123 | Partner (Group T1) |
| priya | user123 | Partner (Group T1) |
| venkat | user123 | Partner (Group T1) |
| anil | user123 | Partner (Group T2) |
| meena | user123 | Partner (Group CR1) |

---

## WhatsApp Business API Setup

1. Create a Meta Business account at developers.facebook.com
2. Create a WhatsApp Business App
3. Get your Phone Number ID and API Key
4. Set in `.env`:
   ```
   WA_API_KEY=your_key
   WA_PHONE_NUMBER_ID=your_phone_id
   ```
5. Without these set, the API runs in **preview mode** (logs to console, no real messages sent)

---

## All timestamps are in IST (Asia/Kolkata timezone)
