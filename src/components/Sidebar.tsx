import { X, LayoutDashboard, ArrowLeftRight, Lightbulb, Sun, Moon, ChevronRight } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import type { Role } from '../store/useAppStore'
import clsx from 'clsx'

const NAV_ITEMS = [
  { key: 'dashboard',     label: 'Overview',     icon: LayoutDashboard },
  { key: 'transactions',  label: 'Transactions', icon: ArrowLeftRight },
  { key: 'insights',      label: 'Insights',     icon: Lightbulb },
] as const

export default function Sidebar() {
  const { activeSection, setActiveSection, role, setRole, theme, toggleTheme, sidebarOpen, setSidebarOpen } = useAppStore()

  const handleNav = (section: typeof activeSection) => {
    setActiveSection(section)
    setSidebarOpen(false)
  }

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={clsx(
          'fixed top-0 left-0 h-full w-64 z-40 flex flex-col',
          'bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800',
          'transition-transform duration-300 ease-in-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-emerald-900">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="font-display font-bold text-xl text-gray-900 dark:text-white tracking-tight">
              Flōw
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => handleNav(key)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                activeSection === key
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
              )}
            >
              <Icon size={18} strokeWidth={activeSection === key ? 2.5 : 2} />
              <span>{label}</span>
              {activeSection === key && (
                <ChevronRight size={14} className="ml-auto text-emerald-500" />
              )}
            </button>
          ))}
        </nav>

        {/* Role Switcher */}
        <div className="px-4 py-3 mx-3 mb-2 rounded-xl bg-gray-50 dark:bg-gray-800/60">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
            Role
          </p>
          <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 p-0.5 bg-white dark:bg-gray-900 gap-0.5">
            {(['viewer', 'admin'] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={clsx(
                  'flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-all',
                  role === r
                    ? r === 'admin'
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'bg-emerald-600 text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                )}
              >
                {r}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            {role === 'admin' ? '✏️ Can add & edit transactions' : '👁️ Read-only view'}
          </p>
        </div>

        {/* Theme toggle */}
        <div className="px-4 pb-5 flex items-center justify-between">
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {theme === 'light' ? 'Light mode' : 'Dark mode'}
          </span>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </aside>
    </>
  )
}
