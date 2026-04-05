import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import {
  formatCurrency,
  getCurrentMonthTransactions,
  getLastMonthTransactions,
  sumByType,
  getNetBalance,
  getSavingsRate,
  getPercentageChange,
} from '../lib/utils'
import clsx from 'clsx'

interface StatCardProps {
  title: string
  value: string
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  iconBg: string
  accent: string
  subValue?: string
}

function StatCard({ title, value, change, changeLabel, icon, iconBg, accent, subValue }: StatCardProps) {
  const isPositive = (change ?? 0) >= 0
  return (
    <div className="card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', iconBg)}>
          {icon}
        </div>
        {change !== undefined && (
          <div
            className={clsx(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
              isPositive
                ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/50'
                : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/50'
            )}
          >
            {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(change).toFixed(1)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
        <p className={clsx('text-2xl font-display font-bold mt-0.5 tracking-tight', accent)}>{value}</p>
        {subValue && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{subValue}</p>
        )}
        {changeLabel && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{changeLabel}</p>
        )}
      </div>
    </div>
  )
}

export default function SummaryCards() {
  const { transactions } = useAppStore()

  const currentMonth = getCurrentMonthTransactions(transactions)
  const lastMonth = getLastMonthTransactions(transactions)

  const currentIncome = sumByType(currentMonth, 'income')
  const currentExpenses = sumByType(currentMonth, 'expense')
  const lastIncome = sumByType(lastMonth, 'income')
  const lastExpenses = sumByType(lastMonth, 'expense')

  const totalBalance = getNetBalance(transactions)
  const savingsRate = getSavingsRate(currentIncome, currentExpenses)

  const incomeChange = getPercentageChange(currentIncome, lastIncome)
  const expenseChange = getPercentageChange(currentExpenses, lastExpenses)

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Balance"
        value={formatCurrency(totalBalance, true)}
        icon={<Wallet size={18} className="text-blue-600 dark:text-blue-400" />}
        iconBg="bg-blue-50 dark:bg-blue-950/50"
        accent="text-gray-900 dark:text-white"
        subValue="All time net"
      />
      <StatCard
        title="Monthly Income"
        value={formatCurrency(currentIncome, true)}
        change={incomeChange}
        changeLabel="vs last month"
        icon={<TrendingUp size={18} className="text-emerald-600 dark:text-emerald-400" />}
        iconBg="bg-emerald-50 dark:bg-emerald-950/50"
        accent="text-emerald-700 dark:text-emerald-400"
      />
      <StatCard
        title="Monthly Expenses"
        value={formatCurrency(currentExpenses, true)}
        change={-expenseChange}
        changeLabel="vs last month"
        icon={<TrendingDown size={18} className="text-red-500 dark:text-red-400" />}
        iconBg="bg-red-50 dark:bg-red-950/50"
        accent="text-red-600 dark:text-red-400"
      />
      <StatCard
        title="Savings Rate"
        value={`${savingsRate.toFixed(0)}%`}
        icon={<PiggyBank size={18} className="text-violet-600 dark:text-violet-400" />}
        iconBg="bg-violet-50 dark:bg-violet-950/50"
        accent="text-violet-700 dark:text-violet-400"
        subValue={`${formatCurrency(Math.max(0, currentIncome - currentExpenses), true)} saved`}
      />
    </div>
  )
}
