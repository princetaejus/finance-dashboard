import { useState } from 'react'
import { Plus, ArrowRight } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import SummaryCards from './SummaryCards'
import TrendChart from './TrendChart'
import BreakdownChart from './BreakdownChart'
import TransactionModal from './TransactionModal'
import { formatCurrency, formatDate } from '../lib/utils'
import { CATEGORY_COLORS } from '../lib/mockData'
import clsx from 'clsx'

function RecentTxItem({ tx }: { tx: any }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
          style={{
            backgroundColor: (CATEGORY_COLORS[tx.category] ?? '#94a3b8') + '20',
            color: CATEGORY_COLORS[tx.category] ?? '#94a3b8',
          }}
        >
          {tx.category.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{tx.description}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(tx.date)} · {tx.category}</p>
        </div>
      </div>
      <span
        className={clsx(
          'text-sm font-semibold',
          tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300'
        )}
      >
        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
      </span>
    </div>
  )
}

export default function DashboardPage() {
  const { transactions, role, setActiveSection } = useAppStore()
  const [modalOpen, setModalOpen] = useState(false)

  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900 dark:text-white">
            Overview
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {role === 'admin' && (
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors self-start sm:self-auto"
          >
            <Plus size={16} />
            Add Transaction
          </button>
        )}
      </div>

      {/* Role banner for viewer */}
      {role === 'viewer' && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 text-sm text-blue-700 dark:text-blue-300">
          <span>👁️</span>
          <span>You're in <strong>Viewer</strong> mode — switch to Admin to add or edit transactions.</span>
        </div>
      )}

      {/* Summary cards */}
      <SummaryCards />

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <TrendChart />
        </div>
        <div>
          <BreakdownChart />
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-gray-900 dark:text-white text-base">
            Recent Transactions
          </h3>
          <button
            onClick={() => setActiveSection('transactions')}
            className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
          >
            View all <ArrowRight size={14} />
          </button>
        </div>
        <div>
          {recent.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No transactions yet</p>
          ) : (
            recent.map((tx) => <RecentTxItem key={tx.id} tx={tx} />)
          )}
        </div>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
