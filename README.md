# Flōw — Finance Dashboard

A clean, professional personal finance dashboard built as a frontend developer assignment for **Zorvyn**. Track income, expenses, and spending patterns with real data persistence, role-based access, and dark mode.

**Live Demo:** [finance-dashboard-orpin-eight.vercel.app](https://finance-dashboard-orpin-eight.vercel.app/)  

<img width="1919" height="902" alt="Screenshot 2026-04-06 095634" src="https://github.com/user-attachments/assets/60bb237e-54c2-450b-9c98-b8f6e30a5d50" />

---


## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + Vite |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3 |
| State Management | Zustand 5 + persist middleware |
| Database | Supabase (PostgreSQL) |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | react-hot-toast |
| Deployment | Vercel |

---

## Features

### Dashboard Overview
- 4 KPI cards — Total Balance, Monthly Income, Expenses, Savings Rate with month-over-month % change
- Balance Trend area chart with 3M / 6M / 12M toggle
- Spending Breakdown donut chart with category legend
- Recent transactions with quick link to full list

### Transactions
- Full table with Date, Description, Category, Type, Amount
- Real-time search by description or category
- Filter by type, category, and date range
- Sort by date or amount
- CSV export of the current filtered view
- Add, Edit, Delete restricted to Admin role only

### Role-Based UI
| Role | Access |
|------|--------|
| Viewer | Read-only — browse, filter, export |
| Admin | Full access — add, edit, delete transactions |

Switch roles via the sidebar toggle. UI adapts instantly.

### Insights
- Top spending category, average daily spend, largest expense, vs last month comparison
- Income vs Expenses 6-month bar chart
- Category breakdown with animated progress bars
- Dynamic smart observations based on real data

### Additional
- Full dark mode persisted across sessions
- LocalStorage persistence via Zustand persist middleware
- Responsive design — mobile sidebar, adaptive table columns
- Form validation with inline error messages
- Empty state handling throughout
- Toast notifications for all actions

---

## Project Structure

```
src/
├── components/
│   ├── Sidebar.tsx           # Navigation, role switcher, theme toggle
│   ├── DashboardPage.tsx     # Overview with KPIs, charts, recent transactions
│   ├── TransactionsPage.tsx  # Table, filters, search, CRUD, CSV export
│   ├── InsightsPage.tsx      # Charts, category breakdown, smart observations
│   ├── SummaryCards.tsx      # 4 KPI stat cards
│   ├── TrendChart.tsx        # Area chart — balance trend
│   ├── BreakdownChart.tsx    # Donut chart — spending by category
│   └── TransactionModal.tsx  # Add / Edit modal with validation
├── store/
│   └── useAppStore.ts        # Zustand store — all state, actions, selectors
├── lib/
│   ├── supabase.ts           # Supabase client + Transaction type
│   ├── mockData.ts           # 88 mock transactions across 6 months
│   └── utils.ts              # Utility functions — format, aggregate, compute
├── App.tsx                   # Root layout + section routing
├── main.tsx                  # Entry point
└── index.css                 # Tailwind base + custom component classes
```

---

## State Management

All state lives in a single Zustand store with persist middleware:

```
AppState
├── transactions: Transaction[]     — source of truth for all data
├── role: 'viewer' | 'admin'        — controls UI visibility
├── theme: 'light' | 'dark'         — persisted to localStorage
├── activeSection                    — current page
├── sidebarOpen                      — mobile sidebar
├── filters: FilterState             — search, type, category, dates, sort
└── getFilteredTransactions()        — computed derived selector
```

On app load, Zustand restores from localStorage instantly, then loadTransactions() fetches fresh data from Supabase in the background. All writes go to Supabase first, then update local state.

---

## Supabase Setup

### 1. Create a project at supabase.com

### 2. Run this SQL in the SQL Editor

```sql
create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  date        date not null,
  description text not null,
  amount      numeric(12,2) not null check (amount > 0),
  type        text not null check (type in ('income','expense')),
  category    text not null,
  notes       text
);

alter table public.transactions enable row level security;

create policy "Allow all for all users"
  on public.transactions for all
  using (true) with check (true);
```

### 3. Get your credentials
Go to Settings → API → copy the Project URL and anon public key.

---

## Local Development

```bash
# Clone the repo
git clone https://github.com/princetaejus/finance-dashboard.git
cd finance-dashboard

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your Supabase URL and anon key to .env.local

# Start the dev server
npm run dev
```

Open http://localhost:5173

The app works without Supabase credentials — it falls back to 88 local mock transactions automatically.

---

## Environment Variables

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

---

## Deployment

Deployed on Vercel. The vercel.json at the root handles SPA routing so page refreshes do not return 404.

To deploy your own:
1. Push to GitHub
2. Import on vercel.com
3. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel environment variables
4. Deploy

---

## Known Limitations

- Role system is frontend only with no server-side enforcement
- No real-time sync between multiple users
- No pagination for large datasets
- Optimistic updates have no rollback on Supabase failure
- Large initial bundle due to Recharts loading upfront

---

## What I Would Improve Given More Time

- Add Supabase Auth with RLS policies tied to authenticated user IDs
- Implement React.lazy and Suspense for chart components to reduce bundle size
- Add Supabase realtime subscriptions for live sync across tabs
- Add loading skeleton components while data fetches
- Memoize the filter selector with useMemo
- Add proper delete confirmation modal with error rollback

---

## Assignment Checklist

| Requirement | Status |
|-------------|--------|
| Dashboard overview with summary cards | Done |
| Time-based visualization | Done — area chart with period toggle |
| Categorical visualization | Done — donut chart by category |
| Transactions list with date, amount, category, type | Done |
| Search and filtering | Done |
| Role-based UI | Done — Viewer and Admin |
| Insights section | Done |
| State management | Done — Zustand with persist |
| Responsive design | Done |
| Empty state handling | Done |
| Dark mode | Done |
| Data persistence | Done — localStorage + Supabase |
| CSV export | Done |
| Animations | Done |
