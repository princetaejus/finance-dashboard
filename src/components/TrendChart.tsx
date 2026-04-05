import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { useAppStore } from '../store/useAppStore'
import { getMonthlyData, formatCurrency } from '../lib/utils'
import clsx from 'clsx'

const PERIODS = [
  { label: '3M', months: 3 },
  { label: '6M', months: 6 },
  { label: '12M', months: 12 },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-sm shadow-xl border-gray-100 dark:border-gray-700 min-w-[160px]">
      <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex justify-between gap-4">
          <span className="text-gray-500 dark:text-gray-400 capitalize">{p.name}</span>
          <span style={{ color: p.color }} className="font-medium">
            {formatCurrency(p.value)}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function TrendChart() {
  const { transactions, theme } = useAppStore()
  const [period, setPeriod] = useState(6)

  const data = getMonthlyData(transactions, period)
  const isDark = theme === 'dark'

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-base">
            Balance Trend
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Income vs expenses over time</p>
        </div>
        <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 p-0.5 bg-gray-50 dark:bg-gray-800 gap-0.5">
          {PERIODS.map(({ label, months }) => (
            <button
              key={months}
              onClick={() => setPeriod(months)}
              className={clsx(
                'px-3 py-1.5 text-xs font-medium rounded-md transition-all',
                period === months
                  ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? '#1f2937' : '#f1f5f9'}
            vertical={false}
          />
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
          <ReferenceLine y={0} stroke={isDark ? '#374151' : '#e5e7eb'} />
          <Area
            type="monotone"
            dataKey="income"
            name="Income"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#incomeGrad)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="expenses"
            name="Expenses"
            stroke="#f43f5e"
            strokeWidth={2}
            fill="url(#expenseGrad)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
