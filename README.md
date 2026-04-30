
# SplitSmart 💸

> A full-stack expense splitting web app — split bills, track balances, and settle up smart.

**SE ZG503 FSAD Assignment | Option A: Built with AI assistance**

---

## Problem Statement

Friends and flatmates share expenses daily — trips, rent, food, utilities — but tracking who owes whom is tedious. SplitSmart is a web-based expense splitting platform that allows groups to track shared expenses, compute balances automatically, and view suggested settlement paths to minimize the number of transactions.

---

## Tech Stack

| Layer     | Technology                           |
|-----------|--------------------------------------|
| Frontend  | React 18, React Router v6, Axios     |
| Backend   | Node.js, Express.js                  |
| Auth      | JWT (jsonwebtoken), bcryptjs         |
| Database  | In-memory (arrays) → PostgreSQL-ready schema |
| Styling   | Custom CSS (no framework)            |

---

## Features

- **Auth** – Register, login, JWT-protected routes
- **Groups** – Create groups by category (trip, home, etc.), add members by search
- **Expenses** – Add expenses, categorize, equal split among all members
- **Balances** – Automatic net balance calculation per member
- **Debt Simplification** – Greedy algorithm to minimize number of settlements
- **Settlements** – Record cash/UPI payments
- **Dashboard** – Personal overview: total owed, owing, net balance
- **Responsive UI** – Works on mobile and desktop

---

## Project Structure

```
splitsmart/
├── backend/
│   ├── src/
│   │   ├── server.js              # Express app entry point
│   │   ├── database.js            # In-memory DB + seed data
│   │   ├── middleware/auth.js     # JWT auth middleware
│   │   └── routes/
│   │       ├── auth.js            # /api/auth/*
│   │       ├── groups.js          # /api/groups/*
│   │       ├── expenses.js        # /api/expenses/*
│   │       └── settlements.js     # /api/settlements/*
│   └── package.json
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js                 # Router + PrivateRoute
│   │   ├── App.css                # Global styles
│   │   ├── index.js
│   │   ├── context/AuthContext.js # Auth state management
│   │   ├── services/api.js        # Axios API layer
│   │   ├── components/Navbar.js
│   │   └── pages/
│   │       ├── Login.js
│   │       ├── Register.js
│   │       ├── Dashboard.js
│   │       ├── GroupDetail.js
│   │       ├── CreateGroup.js
│   │       └── AddExpense.js
│   └── package.json
└── docs/
    ├── API_DOCUMENTATION.md
    ├── DB_SCHEMA.md
    └── ARCHITECTURE.md
```

---

## Setup & Run

### Backend
```bash
cd backend
npm install
npm run dev    # runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start      # runs on http://localhost:3000
```

### Demo Login
```
Email:    alice@demo.com
Password: password123
```
Other demo accounts: bob@demo.com, carol@demo.com, dev@demo.com (all use password123)

---

## REST API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/register          | Register new user        |
| POST   | /api/auth/login             | Login                    |
| GET    | /api/auth/me                | Get current user         |
| GET    | /api/auth/users?q=          | Search users             |
| GET    | /api/groups                 | List user's groups       |
| POST   | /api/groups                 | Create group             |
| GET    | /api/groups/:id             | Get group details        |
| PUT    | /api/groups/:id             | Update group             |
| DELETE | /api/groups/:id             | Delete group             |
| POST   | /api/groups/:id/members     | Add member               |
| GET    | /api/groups/:id/balances    | Get balances + debts     |
| GET    | /api/expenses               | List all expenses        |
| POST   | /api/expenses               | Create expense           |
| GET    | /api/expenses/:id           | Get expense              |
| PUT    | /api/expenses/:id           | Update expense           |
| DELETE | /api/expenses/:id           | Delete expense           |
| POST   | /api/expenses/:id/settle    | Mark as settled          |
| GET    | /api/settlements            | List settlements         |
| POST   | /api/settlements            | Record settlement        |
| GET    | /api/settlements/summary    | Balance summary          |
| GET    | /api/health                 | Health check             |

---

## AI Usage

This project was built using **Claude (Anthropic)** — Option A approach.

**Prompts used:**
- "Build a Node.js/Express REST API for an expense splitting app with JWT auth, groups, expenses, and balance computation"
- "Implement greedy debt simplification algorithm to minimize settlements"
- "Create a React frontend with dark amber editorial aesthetic for SplitSmart"
- "Write complete API documentation in Markdown"
- "Write PostgreSQL-compatible DB schema with indexes"

**AI-generated:** API routes, balance algorithm, CSS design system, auth context, API service layer  
**Manually reviewed/modified:** Business logic edge cases, split computation, error handling flows
