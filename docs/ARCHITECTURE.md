# SplitSmart – Architecture Overview

## System Architecture

```
User (Browser)
      │  HTTPS
      ▼
┌─────────────────────────────────────────────┐
│         React Frontend (port 3000)           │
│  ┌─────────┐ ┌───────────┐ ┌─────────────┐  │
│  │ Auth    │ │ Dashboard │ │ Group Detail │  │
│  │ Pages   │ │           │ │ / Expenses   │  │
│  └─────────┘ └───────────┘ └─────────────┘  │
│  ┌──────────────────────────────────────┐   │
│  │  AuthContext (React Context API)     │   │
│  │  api.js (Axios + interceptors)       │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
      │  REST API / JSON  (Bearer JWT)
      ▼
┌─────────────────────────────────────────────┐
│     Node.js + Express Backend (port 5000)   │
│  ┌──────────┐ ┌────────┐ ┌──────────────┐  │
│  │ /auth    │ │/groups │ │  /expenses   │  │
│  │ login    │ │ CRUD   │ │  CRUD+settle │  │
│  │ register │ │balance │ │              │  │
│  └──────────┘ └────────┘ └──────────────┘  │
│  ┌──────────────────────────────────────┐   │
│  │ authMiddleware (JWT verify)          │   │
│  │ CORS · JSON body parser · logger     │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
      │  read / write
      ▼
┌─────────────────────────────────────────────┐
│       Data Layer (In-memory / PostgreSQL)   │
│  users  │ groups │ groupMembers │ expenses  │
│  settlements │ expenseParticipants          │
└─────────────────────────────────────────────┘
```

## Component Hierarchy (Frontend)

```
App (BrowserRouter + AuthProvider)
├── /login          → Login.js
├── /register       → Register.js
├── / (protected)   → Dashboard.js
│   └── Navbar.js
├── /groups/new     → CreateGroup.js
│   └── Navbar.js
├── /groups/:id     → GroupDetail.js
│   ├── Navbar.js
│   └── [Tabs: Expenses | Balances | Members]
└── /groups/:id/add-expense → AddExpense.js
    └── Navbar.js
```

## Data Flow

1. **Login** → POST /api/auth/login → JWT stored in localStorage
2. **Load Dashboard** → GET /api/groups + GET /api/settlements/summary
3. **View Group** → GET /api/groups/:id + GET /api/groups/:id/balances
4. **Add Expense** → POST /api/expenses → equal split computed server-side
5. **View Balances** → GET /api/groups/:id/balances → greedy debt simplification

## Key Design Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Auth | JWT (stateless) | Easy to scale, no session store needed |
| DB | In-memory arrays | Simple for demo; same interface as DB |
| Split logic | Server-side | Centralised, no client-side discrepancies |
| Balance algo | Greedy O(n log n) | Minimises number of settlement transactions |
| State mgmt | React Context | Lightweight; no Redux needed at this scale |
| Styling | Custom CSS vars | Full control, no framework overhead |
