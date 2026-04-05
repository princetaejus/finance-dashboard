import type { Transaction } from '../lib/supabase'
import { format, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns'

export const formatCurrency = (amount: number, compact = false): string => {
  if (compact && Math.abs(amount) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatDate = (dateStr: string): string =>
  format(parseISO(dateStr), 'MMM d, yyyy')

export const formatShortDate = (dateStr: string): string =>
  format(parseISO(dateStr), 'MMM d')

export const getMonthLabel = (date: Date): string => format(date, 'MMM yyyy')

export const getCurrentMonthTransactions = (transactions: Transaction[]) => {
  const now = new Date()
  const start = format(startOfMonth(now), 'yyyy-MM-dd')
  const end = format(endOfMonth(now), 'yyyy-MM-dd')
  return transactions.filter((t) => t.date >= start && t.date <= end)
}

export const getLastMonthTransactions = (transactions: Transaction[]) => {
  const last = subMonths(new Date(), 1)
  const start = format(startOfMonth(last), 'yyyy-MM-dd')
  const end = format(endOfMonth(last), 'yyyy-MM-dd')
  return transactions.filter((t) => t.date >= start && t.date <= end)
}

export const sumByType = (
  transactions: Transaction[],
  type: 'income' | 'expense'
): number =>
  transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0)

export const getNetBalance = (transactions: Transaction[]): number =>
  transactions.reduce(
    (sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount),
    0
  )

export const getCategoryBreakdown = (
  transactions: Transaction[]
): Array<{ category: string; amount: number; count: number; percentage: number }> => {
  const expenses = transactions.filter((t) => t.type === 'expense')
  const total = expenses.reduce((s, t) => s + t.amount, 0)
  const map: Record<string, { amount: number; count: number }> = {}

  for (const t of expenses) {
    if (!map[t.category]) map[t.category] = { amount: 0, count: 0 }
    map[t.category].amount += t.amount
    map[t.category].count++
  }

  return Object.entries(map)
    .map(([category, { amount, count }]) => ({
      category,
      amount,
      count,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
}

export const getMonthlyData = (
  transactions: Transaction[],
  monthsBack = 6
): Array<{ month: string; income: number; expenses: number; net: number }> => {
  const result = []
  for (let i = monthsBack - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i)
    const start = format(startOfMonth(date), 'yyyy-MM-dd')
    const end = format(endOfMonth(date), 'yyyy-MM-dd')
    const slice = transactions.filter((t) => t.date >= start && t.date <= end)
    const income = sumByType(slice, 'income')
    const expenses = sumByType(slice, 'expense')
    result.push({
      month: format(date, 'MMM'),
      income,
      expenses,
      net: income - expenses,
    })
  }
  return result
}

export const getSavingsRate = (income: number, expenses: number): number => {
  if (income === 0) return 0
  return Math.max(0, Math.min(100, ((income - expenses) / income) * 100))
}

export const getTopCategory = (
  transactions: Transaction[]
): { category: string; amount: number } | null => {
  const breakdown = getCategoryBreakdown(transactions)
  return breakdown.length > 0
    ? { category: breakdown[0].category, amount: breakdown[0].amount }
    : null
}

export const getPercentageChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}
