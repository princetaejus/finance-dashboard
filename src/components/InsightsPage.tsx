import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import { TrendingUp, TrendingDown, Zap, Target, AlertTriangle, CheckCircle } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import {
  getMonthlyData,
  getCategoryBreakdown,
  getCurrentMonthTransactions,
  getLastMonthTransactions,
  sumByType,
  getNetBalance,
  getTopCategory,
  formatCurrency,
  getPercentageChange,
} from '../lib/utils'
import { CATEGORY_COLORS } from '../lib/mockData'
import clsx from 'clsx'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-sm shadow-xl border-gray-100 dark:border-gray-700 min-w-[160px]">
      <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex justify-between gap-4">
          <span style={{ color: p.fill }} className="capitalize">{p.name}</span>
          <span className="font-medium text-gray-800 dark:text-gray-200">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

function InsightCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string
  sub?: string
  color: string
  trend?: 'up' | 'down' | 'neutral'
}) {
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
        <Icon size={18} className="text-current" />
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-display font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{sub}</p>}
      </div>
    </div>
  )
}

export default function InsightsPage() {
  const { transactions, theme } = useAppStore()
  const isDark = theme === 'dark'

  const monthly = getMonthlyData(transactions, 6)
  const current = getCurrentMonthTransactions(transactions)
  const last = getLastMonthTransactions(transactions)

  const currentIncome = sumByType(current, 'income')
  const currentExpenses = sumByType(current, 'expense')
  const lastExpenses = sumByType(last, 'expense')

  const expenseChange = getPercentageChange(currentExpenses, lastExpenses)

  const topCat = getTopCategory(current)
  const breakdown = getCategoryBreakdown(current)

  const largest = [...current]
    .filter((t) => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)[0]

  const daysInMonth = new Date().getDate()
  const avgDailySpend = daysInMonth > 0 ? currentExpenses / daysInMonth : 0

  const allTimeBalance = getNetBalance(transactions)

  // Smart insights
  const insights: { icon: React.ElementType; text: string; type: 'good' | 'warning' | 'info' }[] = []

  if (currentIncome > 0 && currentExpenses / currentIncome < 0.5) {
    insights.push({ icon: CheckCircle, text: `You're spending less than 50% of your income — great savings rate!`, type: 'good' })
  }
  if (topCat && topCat.amount > currentIncome * 0.3) {
    insights.push({ icon: AlertTriangle, text: `${topCat.category} is your highest category at ${formatCurrency(topCat.amount)} — consider reviewing it.`, type: 'warning' })
  }
  if (expenseChange < 0) {
    insights.push({ icon: TrendingDown, text: `Expenses dropped ${Math.abs(expenseChange).toFixed(1)}% vs last month. Keep it up!`, type: 'good' })
  } else if (expenseChange > 20) {
    insights.push({ icon: TrendingUp, text: `Expenses are up ${expenseChange.toFixed(1)}% vs last month. Watch your spending.`, type: 'warning' })
  }
  if (allTimeBalance > 0) {
    insights.push({ icon: Target, text: `Your all-time net balance is positive at ${formatCurrency(allTimeBalance)}.`, type: 'good' })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-gray-900 dark:text-white">Insights</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Patterns and observations from your financial data
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <InsightCard
          icon={Zap}
          label="Top Spending Category"
          value={topCat?.category ?? '—'}
          sub={topCat ? formatCurrency(topCat.amount) + ' this month' : undefined}
          color="bg-orange-50 dark:bg-orange-950/30 text-orange-500"
        />
        <InsightCard
          icon={TrendingDown}
          label="Avg. Daily Spend"
          value={formatCurrency(avgDailySpend)}
          sub="based on this month so far"
          color="bg-blue-50 dark:bg-blue-950/30 text-blue-500"
        />
        <InsightCard
          icon={AlertTriangle}
          label="Largest Expense"
          value={largest ? formatCurrency(largest.amount) : '—'}
          sub={largest?.description}
          color="bg-red-50 dark:bg-red-950/30 text-red-500"
        />
        <InsightCard
          icon={expenseChange <= 0 ? TrendingDown : TrendingUp}
          label="vs Last Month"
          value={`${expenseChange >= 0 ? '+' : ''}${expenseChange.toFixed(1)}%`}
          sub="in expenses"
          color={expenseChange <= 0
            ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600"
            : "bg-red-50 dark:bg-red-950/30 text-red-500"}
        />
      </div>

      {/* Monthly comparison chart */}
      <div className="card p-5">
        <div className="mb-5">
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-base">
            Income vs Expenses — Last 6 Months
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Monthly comparison view</p>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={monthly} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1f2937' : '#f1f5f9'} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: isDark ? '#6b7280' : '#9ca3af' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: isDark ? '#6b7280' : '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={42}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
            />
            <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
            <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Category breakdown table */}
        <div className="card p-5">
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-base mb-4">
            Category Breakdown
          </h3>
          {breakdown.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">No expense data this month</p>
          ) : (
            <div className="space-y-3">
              {breakdown.map((item) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: CATEGORY_COLORS[item.category] ?? '#94a3b8' }}
                      />
                      <span className="text-gray-700 dark:text-gray-300">{item.category}</span>
                      <span className="text-xs text-gray-400">({item.count})</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {formatCurrency(item.amount)}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">{item.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: CATEGORY_COLORS[item.category] ?? '#94a3b8',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Smart Insights */}
        <div className="card p-5">
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-base mb-4">
            Smart Observations
          </h3>
          {insights.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">Add more transactions for insights</p>
          ) : (
            <div className="space-y-3">
              {insights.map((ins, i) => (
                <div
                  key={i}
                  className={clsx(
                    'flex gap-3 p-3 rounded-xl text-sm',
                    ins.type === 'good' && 'bg-emerald-50 dark:bg-emerald-950/30',
                    ins.type === 'warning' && 'bg-amber-50 dark:bg-amber-950/30',
                    ins.type === 'info' && 'bg-blue-50 dark:bg-blue-950/30',
                  )}
                >
                  <ins.icon
                    size={16}
                    className={clsx(
                      'flex-shrink-0 mt-0.5',
                      ins.type === 'good' && 'text-emerald-600 dark:text-emerald-400',
                      ins.type === 'warning' && 'text-amber-600 dark:text-amber-400',
                      ins.type === 'info' && 'text-blue-600 dark:text-blue-400',
                    )}
                  />
                  <p className={clsx(
                    ins.type === 'good' && 'text-emerald-700 dark:text-emerald-300',
                    ins.type === 'warning' && 'text-amber-700 dark:text-amber-300',
                    ins.type === 'info' && 'text-blue-700 dark:text-blue-300',
                  )}>
                    {ins.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
