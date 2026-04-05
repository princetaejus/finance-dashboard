import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { Menu } from 'lucide-react'
import { useAppStore } from './store/useAppStore'
import Sidebar from './components/Sidebar'
import DashboardPage from './components/DashboardPage'
import TransactionsPage from './components/TransactionsPage'
import InsightsPage from './components/InsightsPage'

export default function App() {
  const { activeSection, theme, setSidebarOpen } = useAppStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
  

  
  const { loadTransactions } = useAppStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    loadTransactions()   
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex">
      <Sidebar />

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-sm shadow-emerald-200 dark:shadow-emerald-900">
              <span className="text-white font-bold text-xs">F</span>
            </div>
            <span className="font-display font-bold text-lg text-gray-900 dark:text-white tracking-tight">
              Flōw
            </span>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {activeSection === 'dashboard'    && <DashboardPage />}
          {activeSection === 'transactions' && <TransactionsPage />}
          {activeSection === 'insights'     && <InsightsPage />}
        </main>
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: '14px',
            borderRadius: '12px',
            padding: '12px 16px',
          },
        }}
      />
    </div>
  )
}
