import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Transaction } from '../lib/supabase'
import { supabase, MOCK_TRANSACTIONS } from '../lib/mockData'

export type Role = 'viewer' | 'admin'
export type Theme = 'light' | 'dark'

export interface FilterState {
  search: string
  type: 'all' | 'income' | 'expense'
  category: string
  dateFrom: string
  dateTo: string
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
}

interface AppState {
  transactions: Transaction[]
  isLoading: boolean
  role: Role
  theme: Theme
  activeSection: 'dashboard' | 'transactions' | 'insights'
  sidebarOpen: boolean
  filters: FilterState

  setTransactions: (txs: Transaction[]) => void
  loadTransactions: () => Promise<void>
  addTransaction: (tx: Omit<Transaction, 'id' | 'created_at'>) => Promise<void>
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  setLoading: (loading: boolean) => void

  setRole: (role: Role) => void
  toggleTheme: () => void
  setActiveSection: (section: AppState['activeSection']) => void
  setSidebarOpen: (open: boolean) => void

  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void
  resetFilters: () => void
  getFilteredTransactions: () => Transaction[]
}

const defaultFilters: FilterState = {
  search: '', type: 'all', category: 'all',
  dateFrom: '', dateTo: '', sortBy: 'date-desc',
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      transactions: MOCK_TRANSACTIONS,
      isLoading: false,
      role: 'viewer',
      theme: 'light',
      activeSection: 'dashboard',
      sidebarOpen: false,
      filters: defaultFilters,

      setTransactions: (transactions) => set({ transactions }),

      // Load from Supabase on app start
      loadTransactions: async () => {
        set({ isLoading: true })
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false })

        if (error) {
          console.error('Failed to load transactions:', error.message)
          // Falls back to whatever is in state (mock data or localStorage)
        } else if (data && data.length > 0) {
          set({ transactions: data })
        }
        set({ isLoading: false })
      },

      // Add to Supabase first, then update local state
      addTransaction: async (tx) => {
        const { data, error } = await supabase
          .from('transactions')
          .insert([tx])
          .select()
          .single()

        if (error) {
          console.error('Failed to add transaction:', error.message)
          // Fallback: add locally only
          const newTx: Transaction = {
            ...tx,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          }
          set((s) => ({ transactions: [newTx, ...s.transactions] }))
        } else {
          set((s) => ({ transactions: [data, ...s.transactions] }))
        }
      },

      // Update in Supabase first, then update local state
      updateTransaction: async (id, updates) => {
        const { error } = await supabase
          .from('transactions')
          .update(updates)
          .eq('id', id)

        if (error) {
          console.error('Failed to update transaction:', error.message)
        }
        // Update locally regardless (optimistic update)
        set((s) => ({
          transactions: s.transactions.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }))
      },

      // Delete from Supabase first, then update local state
      deleteTransaction: async (id) => {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', id)

        if (error) {
          console.error('Failed to delete transaction:', error.message)
        }
        // Remove locally regardless
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        }))
      },

      setLoading: (isLoading) => set({ isLoading }),
      setRole: (role) => set({ role }),
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === 'light' ? 'dark' : 'light'
          document.documentElement.classList.toggle('dark', next === 'dark')
          return { theme: next }
        }),
      setActiveSection: (activeSection) => set({ activeSection }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
      resetFilters: () => set({ filters: defaultFilters }),

      getFilteredTransactions: () => {
        const { transactions, filters } = get()
        let result = [...transactions]
        if (filters.search) {
          const q = filters.search.toLowerCase()
          result = result.filter((t) =>
            t.description.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
          )
        }
        if (filters.type !== 'all') result = result.filter((t) => t.type === filters.type)
        if (filters.category && filters.category !== 'all')
          result = result.filter((t) => t.category === filters.category)
        if (filters.dateFrom) result = result.filter((t) => t.date >= filters.dateFrom)
        if (filters.dateTo) result = result.filter((t) => t.date <= filters.dateTo)
        result.sort((a, b) => {
          if (filters.sortBy === 'date-desc') return b.date.localeCompare(a.date)
          if (filters.sortBy === 'date-asc') return a.date.localeCompare(b.date)
          if (filters.sortBy === 'amount-desc') return b.amount - a.amount
          if (filters.sortBy === 'amount-asc') return a.amount - b.amount
          return 0
        })
        return result
      },
    }),
    {
      name: 'flow-finance-storage',
      partialize: (s) => ({ transactions: s.transactions, role: s.role, theme: s.theme }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme === 'dark') document.documentElement.classList.add('dark')
      },
    }
  )
)