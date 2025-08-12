
import React from 'react'
import { Moon, Sun, Smartphone, Mail, Shield, Info } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

const Settings: React.FC = () => {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Configuración</h1>
        <p className="text-sm text-gray-500">Personaliza tu experiencia</p>
      </div>

      {/* Appearance */}
      <div className={`rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold">Apariencia</h2>
        </div>
        
        <div className="p-4">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center space-x-3">
              {isDark ? (
                <Moon className="text-blue-600" size={20} />
              ) : (
                <Sun className="text-yellow-600" size={20} />
              )}
              <div className="text-left">
                <p className="font-medium">Tema</p>
                <p className="text-sm text-gray-500">
                  {isDark ? 'Modo oscuro' : 'Modo claro'}
                </p>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full transition-colors ${
              isDark ? 'bg-blue-600' : 'bg-gray-300'
            } relative`}>
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                isDark ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </div>
          </button>
        </div>
      </div>

      {/* App Info */}
      <div className={`rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold">Información de la App</h2>
        </div>
        
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          <div className="p-4 flex items-center space-x-3">
            <Smartphone className="text-blue-600" size={20} />
            <div>
              <p className="font-medium">Versión</p>
              <p className="text-sm text-gray-500">1.0.0</p>
            </div>
          </div>
          
          <div className="p-4 flex items-center space-x-3">
            <Info className="text-green-600" size={20} />
            <div>
              <p className="font-medium">Acerca de</p>
              <p className="text-sm text-gray-500">Finanza y Emprende - Tu asistente financiero</p>
            </div>
          </div>
        </div>
      </div>

      {/* Support */}
      <div className={`rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold">Soporte</h2>
        </div>
        
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          <button className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left">
            <Mail className="text-blue-600" size={20} />
            <div>
              <p className="font-medium">Contactar Soporte</p>
              <p className="text-sm text-gray-500">Envíanos tus dudas o sugerencias</p>
            </div>
          </button>
          
          <button className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left">
            <Shield className="text-green-600" size={20} />
            <div>
              <p className="font-medium">Política de Privacidad</p>
              <p className="text-sm text-gray-500">Cómo protegemos tu información</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings
