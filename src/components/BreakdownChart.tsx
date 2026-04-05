import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { useAppStore } from '../store/useAppStore'
import { getCategoryBreakdown, getCurrentMonthTransactions, formatCurrency } from '../lib/utils'
import { CATEGORY_COLORS } from '../lib/mockData'

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="card p-3 text-sm shadow-xl border-gray-100 dark:border-gray-700">
      <p className="font-semibold text-gray-700 dark:text-gray-200">{d.category}</p>
      <p className="text-gray-500 dark:text-gray-400 mt-1">
        {formatCurrency(d.amount)} · {d.percentage.toFixed(1)}%
      </p>
    </div>
  )
}

export default function BreakdownChart() {
  const { transactions } = useAppStore()
  const current = getCurrentMonthTransactions(transactions)
  const breakdown = getCategoryBreakdown(current).slice(0, 6)

  if (breakdown.length === 0) {
    return (
      <div className="card p-5 flex items-center justify-center min-h-[300px] text-gray-400 dark:text-gray-600">
        No expense data this month
      </div>
    )
  }

  return (
    <div className="card p-5">
      <div className="mb-5">
        <h3 className="font-display font-semibold text-gray-900 dark:text-white text-base">
          Spending Breakdown
        </h3>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Top categories this month</p>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={breakdown}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
            dataKey="amount"
          >
            {breakdown.map((entry) => (
              <Cell
                key={entry.category}
                fill={CATEGORY_COLORS[entry.category] ?? '#94a3b8'}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="mt-3 space-y-2">
        {breakdown.map((item) => (
          <div key={item.category} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[item.category] ?? '#94a3b8' }}
              />
              <span className="text-gray-600 dark:text-gray-400 truncate max-w-[120px]">
                {item.category}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: CATEGORY_COLORS[item.category] ?? '#94a3b8',
                  }}
                />
              </div>
              <span className="text-gray-700 dark:text-gray-300 font-medium w-16 text-right">
                {formatCurrency(item.amount, true)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
