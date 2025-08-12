
import React from 'react'
import { Link } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

const Header: React.FC = () => {
  const { isDark } = useTheme()

  return (
    <header className={`sticky top-0 z-40 px-4 py-3 border-b transition-colors ${
      isDark 
        ? 'bg-gray-800/95 backdrop-blur-sm border-gray-700' 
        : 'bg-white/95 backdrop-blur-sm border-gray-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">FE</span>
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Finanza y Emprende
            </h1>
          </div>
        </div>
        
        <Link 
          to="/configuracion"
          className={`p-2 rounded-xl transition-colors ${
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          }`}
        >
          <Settings size={20} />
        </Link>
      </div>
    </header>
  )
}

export default Header
