# 🍽️ MessMate — Mess Meal Management System

A full-stack web application for managing mess/hostel meals, bazar expenses, and monthly billing calculations.

---

## ✨ Features

- **🔐 JWT Authentication** — Secure login/register with role-based access (Admin, Manager, Member)
- **👥 Member Management** — Add, edit, deactivate members with role control
- **🍽️ Meal Tracking** — Track Breakfast, Lunch, Dinner per member per day (0–3 per meal type)
- **🛒 Bazar Expense Tracking** — Log grocery/utility expenses with categories
- **📊 Monthly Auto Calculation** — Auto-calculate meal rate and per-member bills
- **💰 Meal Rate Calculation** — `Meal Rate = Total Bazar ÷ Total Meals`
- **📋 Per Member Bill** — `Bill = Member's Meals × Meal Rate`
- **⚖️ Balance Calculation** — Shows who owes whom based on spending vs consumption
- **📱 Responsive Design** — Works on desktop, tablet, and mobile
- **🎨 Clean Dark UI** — Professional dark theme with orange accents

---

## 🏗️ Project Structure

```
mess-meal-app/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (JWT auth)
│   │   ├── Meal.js          # Meal tracking schema
│   │   └── Bazar.js         # Expense tracking schema
│   ├── routes/
│   │   ├── auth.js          # POST /login, /register, GET /me
│   │   ├── members.js       # CRUD for members
│   │   ├── meals.js         # CRUD + summary for meals
│   │   ├── bazar.js         # CRUD + by-member for expenses
│   │   └── reports.js       # Monthly reports, dashboard stats
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly middleware
│   ├── .env.example
│   ├── package.json
│   └── server.js            # Express entry point
│
└── frontend/
    ├── css/
    │   └── styles.css       # Full custom CSS (no Bootstrap dependency)
    ├── js/
    │   ├── api.js           # API client, auth helpers, toast, utils
    │   └── sidebar.js       # Sidebar HTML injection
    ├── index.html           # Dashboard
    ├── login.html           # Login / Register
    ├── meals.html           # Meal entry & history
    ├── bazar.html           # Bazar expense tracking
    ├── report.html          # Monthly billing report
    └── members.html         # Member management (admin only)
```

---

## 🗄️ Database Schema

### User
```
{
  name: String (required)
  email: String (unique, required)
  password: String (hashed with bcrypt)
  role: 'admin' | 'manager' | 'member'
  phone: String
  joinDate: Date
  isActive: Boolean
}
```

### Meal
```
{
  memberId: ObjectId → User
  date: Date
  breakfast: Number (0-3)
  lunch: Number (0-3)
  dinner: Number (0-3)
  totalMeals: Number (auto-calculated)
  month: Number (1-12)
  year: Number
  addedBy: ObjectId → User
  note: String
}
// Unique index: { memberId, date }
```

### Bazar
```
{
  spendBy: ObjectId → User
  amount: Number
  date: Date
  month: Number
  year: Number
  description: String
  category: 'vegetables' | 'meat' | 'fish' | 'rice' | 'oil' | 'spices' | 'utilities' | 'other'
  addedBy: ObjectId → User
}
```

---

## 🔗 REST API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Members (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | Get active members |
| GET | `/api/members/all` | Get all members |
| POST | `/api/members` | Add new member |
| PUT | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Deactivate member |

### Meals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/meals?month=&year=&memberId=` | Get meal entries |
| GET | `/api/meals/summary?month=&year=` | Get meal totals per member |
| POST | `/api/meals` | Add/update meal entry |
| PUT | `/api/meals/:id` | Update meal |
| DELETE | `/api/meals/:id` | Delete meal |

### Bazar
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bazar?month=&year=` | Get expense entries |
| GET | `/api/bazar/by-member?month=&year=` | Get totals per member |
| POST | `/api/bazar` | Add expense |
| PUT | `/api/bazar/:id` | Update expense |
| DELETE | `/api/bazar/:id` | Delete expense |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/monthly?month=&year=` | Full monthly calculation |
| GET | `/api/reports/dashboard` | Dashboard stats |

---

## ⚙️ Setup Instructions

### Prerequisites
- **Node.js** v16+ — [nodejs.org](https://nodejs.org)
- **MongoDB** v5+ — [mongodb.com](https://www.mongodb.com) or use MongoDB Atlas
- **npm** (comes with Node.js)

### Step 1: Clone / Download
```bash
# If using Git
git clone <repo-url>
cd mess-meal-app

# Or just extract the zip and navigate to the folder
cd mess-meal-app
```

### Step 2: Install Dependencies
```bash
cd backend
npm install
```

### Step 3: Configure Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your values:
nano .env
```

`.env` contents:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mess_meal_db
JWT_SECRET=your_super_secret_key_change_this
NODE_ENV=development
```

> **MongoDB Atlas (Cloud):** Replace `MONGODB_URI` with your Atlas connection string:
> `mongodb+srv://username:password@cluster.mongodb.net/mess_meal_db`

### Step 4: Start the Server
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

### Step 5: Open in Browser
```
http://localhost:5000
```

### Step 6: First Login
1. Go to `http://localhost:5000/login.html`
2. Click **"Register here"**
3. **The first registered user automatically becomes Admin**
4. Add more members from the Members page

---

## 💡 Calculation Logic

### Meal Rate
```
Meal Rate = Total Bazar Expense ÷ Total Meals in Month
```

### Member's Bill
```
Member Bill = Member's Total Meals × Meal Rate
```

### Balance
```
Balance = Member's Total Spending (Bazar) - Member's Bill
```
- **Positive Balance** → Member spent more than their bill → Will **receive** money back
- **Negative Balance** → Member spent less than their bill → **Needs to pay**

---

## 🔒 Access Control

| Feature | Admin/Manager | Member |
|---------|:---:|:---:|
| View Dashboard | ✅ | ✅ |
| Add own meals | ✅ | ✅ |
| Add meals for others | ✅ | ❌ |
| Add own bazar | ✅ | ✅ |
| Add bazar for others | ✅ | ❌ |
| View reports | ✅ | ✅ |
| Manage members | ✅ | ❌ |
| Delete any record | ✅ | ❌ |

---

## 🚀 Deployment

### Using PM2 (Production)
```bash
npm install -g pm2
pm2 start backend/server.js --name "messmate"
pm2 save
pm2 startup
```

### Using Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --production
COPY backend .
COPY frontend ../frontend
EXPOSE 5000
CMD ["node", "server.js"]
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT + bcryptjs |
| Frontend | Vanilla HTML, CSS, JavaScript |
| Fonts | Syne + DM Sans (Google Fonts) |
| Styling | Custom CSS (no framework dependency) |
