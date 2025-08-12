
import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, ArrowUpDown, BarChart3, BookOpen } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

const BottomNavigation: React.FC = () => {
  const location = useLocation()
  const { isDark } = useTheme()

  const navItems = [
    { path: '/', icon: Home, label: 'Inicio' },
    { path: '/transacciones', icon: ArrowUpDown, label: 'Transacciones' },
    { path: '/metricas', icon: BarChart3, label: 'Métricas' },
    { path: '/aprende', icon: BookOpen, label: 'Aprende' }
  ]

  return (
    <nav className={`fixed bottom-0 left-0 right-0 border-t transition-colors ${
      isDark 
        ? 'bg-gray-800/95 backdrop-blur-sm border-gray-700' 
        : 'bg-white/95 backdrop-blur-sm border-gray-200'
    }`}>
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path
          
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all ${
                isActive
                  ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/30'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNavigation
